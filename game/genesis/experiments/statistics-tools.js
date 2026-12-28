/* Statistics labs. Pure numerical kernels, no renderer or notebook dependencies.
   See docs/stem/methods.md for domains, conventions, limitations and references. */
(function(root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.StatisticsTools = factory();
})(typeof globalThis === 'object' ? globalThis : this, function() {
  'use strict';

  const api = {};
  const arr = a => Array.isArray(a) && a.length <= 100000;
  const numeric = x => Number.isFinite(x) && Math.abs(x) <= 1e100;
  const valid = a => arr(a) && a.length > 0 && Array.from(a).every(numeric);
  const absent = x => x == null || (typeof x === 'string' && x.trim() === '') || Number.isNaN(x);
  const category = x => !absent(x) && (typeof x === 'string' || typeof x === 'boolean' || numeric(x));
  const integer = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
  const probability = p => Number.isFinite(p) && p >= 0 && p <= 1;
  const interior = p => probability(p) && p > 0 && p < 1;
  const conventionOK = t => t === 'sample' || t === 'population';
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
  const asc = (a,b) => a-b;
  const seq = (n, fn) => Array.from({length:n}, (_,i) => fn(i));

  // Neumaier compensation keeps small terms when signs differ.
  function sum(a) {
    let s = 0, error = 0;
    for (const v of a) {
      const t = s + v;
      error += Math.abs(s) >= Math.abs(v) ? (s - t) + v : (v - t) + s;
      s = t;
    }
    return s + error;
  }
  const avg = a => a.length ? sum(a) / a.length : null;
  const dot = (a,b) => sum(a.map((x,i) => x * b[i]));
  const mean = values => arr(values) ? avg(values.filter(numeric)) : null;
  function centered(a) {
    if (!a.length) return [];
    const shift = a[0], d = a.map(x => x - shift), correction = avg(d);
    return d.map(x => x - correction);
  }

  // 01–02. Missing labels, unexpected labels and genuine zeros are distinct.
  function frequency(values, labels = [], ordered = false) {
    if (!arr(values) || !arr(labels) || !Array.from(labels).every(category) ||
        new Set(labels).size !== labels.length || typeof ordered !== 'boolean' || (ordered && !labels.length)) return null;
    const counts = new Map(labels.map(k => [k, 0]));
    let missing = 0, invalid = 0;
    for (const v of values) {
      if (absent(v)) missing++;
      else if (!category(v) || (labels.length && !counts.has(v))) invalid++;
      else counts.set(v, (counts.get(v) || 0) + 1);
    }
    const n = values.length - missing - invalid, rows = [];
    let running = 0, most = 0;
    for (const [label,count] of counts) {
      running += count;
      most = Math.max(most, count);
      rows.push({label, count, relative:n ? count/n : null, percent:n ? 100*count/n : null,
        cumulative:ordered && n ? running/n : null, cumulativeCount:ordered ? running : null});
    }
    return {n, total:values.length, missing, invalid, rows, ordered,
      winners:n ? rows.filter(r => r.count === most).map(r => r.label) : []};
  }

  function histogram(values, edges) {
    if (!arr(values) || !valid(edges) || edges.length < 2 || edges.some((v,i) => i && v <= edges[i-1])) return null;
    const bins = seq(edges.length-1, i => ({lower:edges[i], upper:edges[i+1], count:0, closedRight:i===edges.length-2}));
    let missing=0, outside=0, invalid=0;
    for (const v of values) {
      if (absent(v)) { missing++; continue; }
      if (!numeric(v)) { invalid++; continue; }
      if (v < edges[0] || v > edges[edges.length-1]) { outside++; continue; }
      let lo=0, hi=edges.length-1;
      while (hi-lo > 1) {
        const mid = (lo+hi)>>1;
        if (edges[mid] > v) hi=mid; else lo=mid;
      }
      bins[lo].count++;
    }
    const n = values.length - missing - outside - invalid;
    for (const b of bins) {
      b.relative = n ? b.count/n : null;
      const density = n ? b.relative/(b.upper-b.lower) : null;
      b.density = Number.isFinite(density) ? density : null;
    }
    return {n, total:values.length, missing, invalid, outside, bins};
  }

  // Linear interpolation between order statistics, R quantile type 7.
  function percentile(sorted, p) {
    if (!sorted.length || !probability(p)) return null;
    const pos=(sorted.length-1)*p, i=Math.floor(pos), f=pos-i;
    return f ? (1-f)*sorted[i] + f*sorted[i+1] : sorted[i];
  }
  function quantile(values,p) {
    return arr(values) ? percentile(values.filter(numeric).sort(asc), p) : null;
  }

  // 03. Deviations and standardized values are aligned with the input rows.
  function summary(values, convention='sample') {
    if (!arr(values) || !conventionOK(convention)) return null;
    const raw=Array.from(values), xs=raw.filter(numeric), sorted=xs.slice().sort(asc), n=xs.length;
    const missing=raw.filter(absent).length, invalid=raw.length-n-missing;
    const min=n ? sorted[0] : null, max=n ? sorted[n-1] : null;
    const q1=percentile(sorted,.25), q3=percentile(sorted,.75), iqr=n ? q3-q1 : null;
    const lowerFence=n ? q1-1.5*iqr : null, upperFence=n ? q3+1.5*iqr : null;
    const outliers=sorted.filter(x => x < lowerFence || x > upperFence);
    const body=sorted.filter(x => x >= lowerFence && x <= upperFence);
    const tally=frequency(sorted);
    const modes=tally.rows.length<n ? tally.winners : [];
    const dev=centered(xs), sumSquares=dot(dev,dev), denominator=Math.max(0,n-(convention==='sample'?1:0));
    const variance=denominator ? sumSquares/denominator : null;
    const sd=variance===null ? null : Math.sqrt(variance);
    let k=0;
    const deviations=raw.map(v => numeric(v) ? dev[k++] : null);
    const zScores=deviations.map(d => sd && d!==null ? d/sd : null);
    return {n,total:raw.length,missing,invalid,mean:avg(xs),median:percentile(sorted,.5),modes,
      min,max,range:n ? max-min : null,q1,q3,iqr,lowerFence,upperFence,outliers,
      lowerWhisker:n ? body[0] : null,upperWhisker:n ? body[body.length-1] : null,sorted,deviations,
      sumSquares,variance,sd,denominator,zScores,convention,quartileType:7};
  }

  // 04. Assign each tie the average of its one-based ranks.
  function ranks(values) {
    if (!arr(values)) return null;
    const out=Array(values.length).fill(null);
    const order=seq(values.length,i=>i).filter(i=>numeric(values[i])).sort((i,j)=>values[i]-values[j]);
    for (let i=0; i<order.length;) {
      let end=i+1;
      while (end<order.length && values[order[end]]===values[order[i]]) end++;
      const average=(i+1+end)/2;
      while (i<end) out[order[i++]]=average;
    }
    return out;
  }
  function moments(x,y) {
    const a=centered(x), b=centered(y);
    const xx=dot(a,a), yy=dot(b,b), xy=dot(a,b);
    const r=xx>0 && yy>0 ? clamp((xy/Math.sqrt(xx))/Math.sqrt(yy),-1,1) : null;
    return {a,b,xx,yy,xy,r};
  }
  function pairs(xs,ys,convention='sample') {
    if (!arr(xs)||!arr(ys)||xs.length!==ys.length||!conventionOK(convention)) return null;
    const x=[], y=[], indices=[];
    for (let i=0;i<xs.length;i++) {
      if (numeric(xs[i])&&numeric(ys[i])) {x.push(xs[i]);y.push(ys[i]);indices.push(i);}
    }
    const n=x.length, denominator=Math.max(0,n-(convention==='sample'?1:0));
    const m=moments(x,y), spearman=moments(ranks(x),ranks(y)).r;
    const slope=m.xx>0 ? m.xy/m.xx : null, intercept=slope===null ? null : avg(y)-slope*avg(x);
    const residuals=slope===null ? [] : m.b.map((v,i)=>v-slope*m.a[i]);
    return {n,total:xs.length,missing:xs.length-n,indices,x,y,convention,denominator,
      covariance:denominator ? m.xy/denominator : null,pearson:m.r,spearman,slope,intercept,residuals,
      r2:m.r===null ? null : m.r*m.r};
  }
  Object.assign(api, {frequency,histogram,mean,quantile,summary,ranks,pairs});

  // 05. Events, intersections and expected counts in the two arms of a tree.
  function events(a,b,both) {
    if (![a,b,both].every(probability) || both>Math.min(a,b) || both<Math.max(0,a+b-1)-1e-14) return null;
    return {a,b,both,notA:1-a,notB:1-b,union:clamp(a+b-both,0,1),
      aGivenB:b ? both/b : null,bGivenA:a ? both/a : null,
      independent:Math.abs(both-a*b)<=1e-12*Math.max(both,a*b)};
  }
  function alarm(prior,sensitivity,falsePositive,n=1000) {
    if (![prior,sensitivity,falsePositive].every(probability) || !integer(n,1,1e9)) return null;
    const truePos=n*prior*sensitivity, falsePos=n*(1-prior)*falsePositive;
    return {n,truePos,falsePos,trueNeg:n*(1-prior)-falsePos,falseNeg:n*prior-truePos,
      posterior:truePos+falsePos ? truePos/(truePos+falsePos) : null};
  }
  function choose(n,k) {
    if (!integer(n,0,1e6)||!integer(k,0,n)) return null;
    k=Math.min(k,n-k);
    let v=1;
    for (let i=1;i<=k;i++) {
      // Cancel the denominator before multiplying to keep integer exactness.
      let g=v, d=i;
      while (d) [g,d]=[d,g%d];
      v=(v/g)*((n-k+i)/(i/g));
      if (!Number.isSafeInteger(v)) return null;
    }
    return v;
  }

  // 06. Positive arguments only. Recurrence to x >= 12, followed by the
  // Bernoulli expansion of log Gamma. Work in log space for the tails.
  function lgamma(x) {
    let shift=0;
    while (x<12) {shift-=Math.log(x);x++;}
    const h=1/(x*x);
    return shift+(x-.5)*Math.log(x)-x+.5*Math.log(2*Math.PI)+
      (1/12+h*(-1/360+h*(1/1260+h*(-1/1680+h*(1/1188-h*691/360360)))))/x;
  }
  const logBeta=(a,b)=>lgamma(a)+lgamma(b)-lgamma(a+b);
  const nonzero=x=>Math.abs(x)<1e-280 ? (x<0?-1:1)*1e-280 : x;

  // Regularized incomplete beta by a continued fraction. Symmetry places
  // the calculation in the faster-converging tail.
  function betaCDF(x,a,b) {
    if (!probability(x) || !numeric(a) || !numeric(b) || a<=0 || b<=0 || a+b>1e6) return null;
    if (x===0 || x===1) return x;
    const flip=x>(a+1)/(a+b+2);
    if (flip) {x=1-x;[a,b]=[b,a];}
    let c=1, d=1/nonzero(1-x*(a+b)/(a+1)), value=d;
    for (let i=1;i<=1200;i++) {
      const even=i*(b-i)*x/((a+2*i-1)*(a+2*i));
      const odd=-(a+i)*(a+b+i)*x/((a+2*i)*(a+2*i+1));
      for (const u of [even,odd]) {
        c=nonzero(1+u/c);
        d=1/nonzero(1+u*d);
        value*=c*d;
      }
      if (Math.abs(c*d-1)<3e-15) {
        const p=Math.exp(a*Math.log(x)+b*Math.log1p(-x)-logBeta(a,b))*value/a;
        return clamp(flip ? 1-p : p,0,1);
      }
    }
    return null;
  }

  // Regularized upper incomplete gamma. Use a positive-term series at
  // small x and the upper continued fraction when subtracting would cancel.
  function gammaQ(a,x) {
    if (x===0) return 1;
    if (x===Infinity) return 0;
    const weight=Math.exp(a*Math.log(x)-x-lgamma(a));
    if (x<a+1) {
      let term=1/a, total=term;
      for (let i=1;i<=4096;i++) {
        term*=x/(a+i);total+=term;
        if (term<=2e-16*total) return clamp(1-weight*total,0,1);
      }
    } else {
      let b=x+1-a, c=1e280, d=1/nonzero(b), value=d;
      for (let i=1;i<=1200;i++) {
        const u=i*(a-i);
        b+=2; c=nonzero(b+u/c); d=1/nonzero(b+u*d); value*=c*d;
        if (Math.abs(c*d-1)<3e-15) return clamp(weight*value,0,1);
      }
    }
    return null;
  }

  function binomial(k,n,p) {
    if (!integer(n,0,1e6)||!Number.isSafeInteger(k)||!probability(p)) return null;
    if (k<0 || k>n) return 0;
    if (p===0 || p===1) return k===n*p ? 1 : 0;
    const logN=lgamma(n+1)-lgamma(k+1)-lgamma(n-k+1);
    return clamp(Math.exp(logN+k*Math.log(p)+(n-k)*Math.log1p(-p)),0,1);
  }
  function poisson(k,lambda) {
    if (!integer(k,-1e6,1e6)||!numeric(lambda)||lambda<0||lambda>1e6) return null;
    if (k<0) return 0;
    if (lambda===0) return k===0 ? 1 : 0;
    return clamp(Math.exp(k*Math.log(lambda)-lambda-lgamma(k+1)),0,1);
  }
  function expectation(values,probs) {
    if (!valid(values)||!valid(probs)||values.length!==probs.length ||
        !probs.every(probability)||Math.abs(sum(probs)-1)>1e-12) return null;
    const m=dot(values,probs), variance=dot(values.map(x=>(x-m)**2),probs);
    return {mean:m,variance,sd:Math.sqrt(variance)};
  }
  function normalCDF(x,mu=0,sd=1) {
    if (![x,mu,sd].every(numeric) || sd<=0) return null;
    const z=(x-mu)/sd, q=gammaQ(.5,z*z/2);
    return q===null ? null : z<0 ? q/2 : 1-q/2;
  }
  function normalQuantile(p) {
    if (!interior(p)) return null;
    if (p===.5) return 0;
    const target=Math.min(p,1-p);
    let lo=0, hi=40;
    for (let i=0;i<65;i++) {
      const mid=(lo+hi)/2;
      if (normalCDF(-mid)>target) lo=mid; else hi=mid;
    }
    return (p<.5 ? -1 : 1)*(lo+hi)/2;
  }
  function tTail(t,df) {
    if (!Number.isFinite(t)||!numeric(df)||df<=0) return null;
    return betaCDF(df/(df+t*t),df/2,.5);
  }
  function criticalT(df,level) {
    if (!interior(level) || df<1 || df>1e6) return null;
    let lo=0, hi=1;
    while (tTail(hi,df)>1-level && hi<1e18) hi*=2;
    for (let i=0;i<60;i++) {
      const mid=(lo+hi)/2;
      if (tTail(mid,df)>1-level) lo=mid; else hi=mid;
    }
    return (lo+hi)/2;
  }
  function fTail(f,d1,d2) {
    if (!Number.isFinite(f)||f<0||!(d1>0)||!(d2>0)) return null;
    return betaCDF(d2/(d2+d1*f),d2/2,d1/2);
  }
  Object.assign(api,{events,alarm,choose,binomial,poisson,expectation,normalCDF,normalQuantile,betaCDF,tTail,fTail});

  // 07–08. Central two-sided intervals and tests. Assumptions belong with
  // the claim: a high level of confidence cannot repair a biased sample.
  function meanCI(values,level=.95) {
    if (!valid(values)||values.length<2||!interior(level)) return null;
    const n=values.length, estimate=avg(values), dev=centered(values), df=n-1;
    const sd=Math.sqrt(dot(dev,dev)/df), se=sd/Math.sqrt(n), critical=criticalT(df,level);
    return {n,estimate,sd,se,df,level,critical,lower:estimate-critical*se,upper:estimate+critical*se};
  }
  function wilson(successes,n,level=.95) {
    if (!integer(n,1,1e9)||!integer(successes,0,n)||!interior(level)) return null;
    const p=successes/n,z=-normalQuantile((1-level)/2),z2=z*z, denom=1+z2/n;
    const center=(p+z2/(2*n))/denom, radius=z*Math.sqrt(p*(1-p)/n+z2/(4*n*n))/denom;
    return {n,estimate:p,se:Math.sqrt(p*(1-p)/n),level,critical:z,
      lower:successes===0 ? 0 : center-radius,upper:successes===n ? 1 : center+radius};
  }
  function sampleSize(sd,margin,level=.95) {
    if (!numeric(sd)||sd<=0||!numeric(margin)||margin<=0||!interior(level)) return null;
    const n=Math.ceil((normalQuantile((1-level)/2)*sd/margin)**2);
    return Number.isSafeInteger(n) ? Math.max(1,n) : null;
  }
  function power(delta,sd,n,alpha=.05) {
    if (!numeric(delta)||!numeric(sd)||sd<=0||!integer(n,1,1e9)||!interior(alpha)) return null;
    const z=-normalQuantile(alpha/2), shift=Math.abs(delta)*Math.sqrt(n)/sd;
    if (shift>40+z) return 1;
    return clamp(normalCDF(-z-shift)+normalCDF(shift-z),0,1);
  }
  function adjust(pValues, method='holm') {
    if (!valid(pValues)||!pValues.every(probability)||!['holm','bonferroni','BH'].includes(method)) return null;
    const n=pValues.length;
    if (method==='bonferroni') return pValues.map(p=>Math.min(1,n*p));
    const order=seq(n,i=>i).sort((i,j)=>pValues[i]-pValues[j]),out=[];
    if (method==='holm') {
      let running=0;
      order.forEach((j,i)=>{running=Math.max(running,(n-i)*pValues[j]);out[j]=Math.min(1,running);});
    } else {
      let running=1;
      for(let i=n-1;i>=0;i--){
        const j=order[i];running=Math.min(running,n*pValues[j]/(i+1));out[j]=running;
      }
    }
    return out;
  }
  Object.assign(api,{meanCI,wilson,sampleSize,power,adjust});

  // 09. Each t test uses a two-sided alternative and a confidence interval
  // for the signed contrast x minus y. No implicit complete-case deletion.
  function testMean(x,mu=0,level=.95) {
    const ci=meanCI(x,level);
    if (!ci || !numeric(mu) || !ci.se) return null;
    const statistic=(ci.estimate-mu)/ci.se;
    return {...ci,mu,statistic,p:tTail(statistic,ci.df),effect:(ci.estimate-mu)/ci.sd};
  }
  function paired(x,y,level=.95) {
    if (!valid(x)||!valid(y)||x.length!==y.length) return null;
    const differences=x.map((v,i)=>v-y[i]), test=testMean(differences,0,level);
    return test ? {...test,differences} : null;
  }
  function welch(x,y,level=.95) {
    if (!valid(x)||!valid(y)||x.length<2||y.length<2||!interior(level)) return null;
    const u=centered(x),v=centered(y),n=x.length,m=y.length;
    const sx=dot(u,u)/(n-1),sy=dot(v,v)/(m-1);
    const a=sx/n,b=sy/m, se=Math.sqrt(a+b);
    if (!(se>0)) return null;
    const df=1/((a/(a+b))**2/(n-1)+(b/(a+b))**2/(m-1));
    const estimate=avg(x)-avg(y), statistic=estimate/se, critical=criticalT(df,level);
    const pooled=Math.sqrt(((n-1)*sx+(m-1)*sy)/(n+m-2));
    return {n:[n,m],estimate,se,statistic,df,p:tTail(statistic,df),level,critical,
      lower:estimate-critical*se,upper:estimate+critical*se,effect:estimate/pooled};
  }

  function rectangular(X,minRows=1,minCols=1,maxCols=32) {
    return arr(X)&&X.length>=minRows&&arr(X[0])&&integer(X[0].length,minCols,maxCols)&&
      X.length*X[0].length<=200000&&Array.from(X).every(r=>valid(r)&&r.length===X[0].length);
  }
  const transpose=X=>seq(X[0].length,j=>X.map(r=>r[j]));
  function chiSquare(counts) {
    if (!rectangular(counts,2,2,128)||!counts.every(r=>r.every(c=>integer(c,0,1e9)))) return null;
    const margins=counts.map(sum), cols=transpose(counts).map(sum), n=sum(margins);
    if (margins.includes(0)||cols.includes(0)) return null;
    const expected=margins.map(m=>cols.map(c=>m*c/n));
    const df=(margins.length-1)*(cols.length-1);
    const statistic=sum(counts.map((r,i)=>sum(r.map((x,j)=>(x-expected[i][j])**2/expected[i][j]))));
    return {n,statistic,df,p:gammaQ(df/2,statistic/2),expected,
      sparse:expected.some(r=>r.some(x=>x<5)),cramersV:Math.sqrt(statistic/(n*Math.min(margins.length-1,cols.length-1)))};
  }
  function fTest(ss,df1,error,df2) {
    if (error<=0 || df1<=0 || df2<=0) return null;
    const statistic=(ss/df1)/(error/df2);
    return {ss,error,df:[df1,df2],statistic,p:fTail(statistic,df1,df2),partialEta2:ss/(ss+error)};
  }
  const ssWithin=group=>{const d=centered(group);return dot(d,d);};
  function groupList(groups) {
    return arr(groups)&&groups.length>=2&&groups.length<=512&&Array.from(groups).every(valid)&&
      sum(groups.map(g=>g.length))<=100000;
  }
  function anova(groups) {
    if (!groupList(groups)) return null;
    const n=sum(groups.map(g=>g.length)), means=groups.map(avg),grandMean=sum(groups.map(sum))/n;
    const between=sum(means.map((v,i)=>groups[i].length*(v-grandMean)**2));
    const test=fTest(between,groups.length-1,sum(groups.map(ssWithin)),n-groups.length);
    return test ? {...test,n,means,grandMean} : null;
  }
  // Subjects in rows, repeated conditions in columns. One within-subject
  // factor with complete cells and the uncorrected sphericity assumption.
  function repeated(matrix) {
    if (!rectangular(matrix,2,2)) return null;
    const n=matrix.length, k=matrix[0].length, subjects=matrix.map(avg), means=transpose(matrix).map(avg);
    const grandMean=avg(subjects), ss=n*ssWithin(means);
    const error=sum(matrix.map((row,i)=>sum(row.map((x,j)=>(x-subjects[i]-means[j]+grandMean)**2))));
    const test=fTest(ss,k-1,error,(n-1)*(k-1));
    return test ? {...test,n,means,grandMean,subjectSS:k*ssWithin(subjects)} : null;
  }
  // Independent, equally replicated cells in order [00, 01, 10, 11].
  // The research institute owns the distinct within-participant design.
  function factorial(cells) {
    if (!rectangular(cells,4,2,10000)||cells.length!==4) return null;
    const means=cells.map(avg),[a,b,c,d]=means, n=cells[0].length;
    const error=sum(cells.map(ssWithin)), df2=4*(n-1);
    if (!(error>0)) return null;
    const deltaA=(c+d-a-b)/2, deltaB=(b+d-a-c)/2, interaction=(d-c)-(b-a);
    return {means,perCell:n,deltaA,deltaB,interaction,
      A:fTest(n*deltaA**2,1,error,df2), B:fTest(n*deltaB**2,1,error,df2),
      AB:fTest(n*interaction**2/4,1,error,df2)};
  }
  Object.assign(api,{testMean,paired,welch,chiSquare,anova,repeated,factorial});

  // 10. Least squares by a twice-orthogonalized QR factorization. Reject
  // linearly dependent columns, rather than inventing a unique solution.
  function solveQR(X,y) {
    const cols=transpose(X), Q=[], R=cols.map(()=>Array(cols.length).fill(0));
    for (let i=0;i<cols.length;i++) {
      const v=cols[i].slice(), length=Math.sqrt(dot(v,v));
      for (let pass=0;pass<2;pass++) {
        for (let j=0;j<i;j++) {
          const a=dot(v,Q[j]);R[j][i]+=a;
          for (let t=0;t<v.length;t++) v[t]-=a*Q[j][t];
        }
      }
      const norm=Math.sqrt(dot(v,v));
      if (!(norm>1e-11*length)) return null;
      R[i][i]=norm;Q.push(v.map(a=>a/norm));
    }
    const b=Q.map(q=>dot(q,y));
    for(let i=b.length-1;i>=0;i--){
      for(let j=i+1;j<b.length;j++) b[i]-=R[i][j]*b[j];
      b[i]/=R[i][i];
    }
    return b.every(Number.isFinite) ? b : null;
  }
  function design(X,y) {
    if (valid(X)) X=X.map(v=>[v]);
    if (!rectangular(X,3,1,16)||!valid(y)||X.length!==y.length||X.length<=X[0].length+1) return null;
    const columns=transpose(X),means=columns.map(avg), dev=columns.map(centered);
    const scales=dev.map(v=>Math.sqrt(dot(v,v)/(v.length-1)));
    if (scales.some(s=>!(s>0))) return null;
    const matrix=X.map((r,i)=>[1,...r.map((_,j)=>dev[j][i]/scales[j])]);
    const coefficients=beta=>{
      const slopes=beta.slice(1).map((b,i)=>b/scales[i]);
      return [beta[0]-dot(slopes,means),...slopes];
    };
    return {matrix,coefficients};
  }

  function regression(X,y) {
    const d=design(X,y); if (!d) return null;
    const beta=solveQR(d.matrix,y); if (!beta) return null;
    const fitted=d.matrix.map(r=>dot(r,beta)), residuals=y.map((v,i)=>v-fitted[i]);
    const n=y.length, df=n-beta.length, sse=dot(residuals,residuals), sst=ssWithin(y);
    const r2=sst ? 1-sse/sst : null;
    const logLik=sse>Number.EPSILON*Number.EPSILON*Math.max(1,sst) ? -n*(1+Math.log(2*Math.PI*sse/n))/2 : null;
    return {kind:'linear',coefficients:d.coefficients(beta),fitted,residuals,n,df,sse,r2,
      residualSD:Math.sqrt(sse/df),adjustedR2:r2===null ? null : 1-(1-r2)*(n-1)/df,logLik,
      aic:logLik===null ? null : 2*(beta.length+1)-2*logLik,
      bic:logLik===null ? null : Math.log(n)*(beta.length+1)-2*logLik};
  }
  const sigmoid=x=>x>=0 ? 1/(1+Math.exp(-x)) : Math.exp(x)/(1+Math.exp(x));
  const softplus=x=>Math.max(0,x)+Math.log1p(Math.exp(-Math.abs(x)));
  function logistic(X,y) {
    const d=design(X,y);
    if (!d||!y.every(v=>v===0||v===1)||!y.includes(0)||!y.includes(1)||y.length>12000) return null;
    const p=d.matrix[0].length;
    let beta=Array(p).fill(0),iterations=0;
    const likelihood=b=>-sum(d.matrix.map((r,i)=>softplus((y[i]?-1:1)*dot(r,b))));
    let logLik=likelihood(beta);
    for (;iterations<60;iterations++){
      const eta=d.matrix.map(r=>dot(r,beta)), probs=eta.map(sigmoid);
      const weights=probs.map(pi=>Math.sqrt(Math.max(pi*(1-pi),1e-15)));
      const step=solveQR(d.matrix.map((r,i)=>r.map(v=>v*weights[i])),y.map((v,i)=>(v-probs[i])/weights[i]));
      if (!step || beta.some(v=>Math.abs(v)>40)) return null;
      let factor=1, next, ll;
      do {
        next=beta.map((v,i)=>v+factor*step[i]);ll=likelihood(next);
        factor/=2;
      } while (ll<logLik-1e-12 && factor>1e-9);
      if (!Number.isFinite(ll)||ll<logLik-1e-12) return null;
      beta=next;logLik=ll;
      if (Math.max(...step.map(Math.abs))<1e-9) break;
    }
    if (iterations===60 || beta.some(v=>Math.abs(v)>40)) return null;
    const fitted=d.matrix.map(r=>sigmoid(dot(r,beta)));
    return {kind:'logistic',coefficients:d.coefficients(beta),fitted,residuals:y.map((v,i)=>v-fitted[i]),
      n:y.length,df:y.length-p,iterations:iterations+1,logLik,aic:2*p-2*logLik,bic:Math.log(y.length)*p-2*logLik};
  }
  function predict(model,row) {
    if (numeric(row)) row=[row];
    if (!valid(row)||!model||!valid(model.coefficients)||row.length+1!==model.coefficients.length) return null;
    const eta=dot(model.coefficients,[1,...row]);
    return model.kind==='linear' ? eta : model.kind==='logistic' ? sigmoid(eta) : null;
  }
  function validation(model,X,y) {
    if (!arr(X)||!valid(y)||y.length!==X.length) return null;
    const predictions=Array.from(X,r=>predict(model,r));
    if (!valid(predictions)) return null;
    const errors=predictions.map((v,i)=>v-y[i]);
    return {n:y.length,predictions,mae:avg(errors.map(Math.abs)),rmse:Math.sqrt(dot(errors,errors)/y.length)};
  }
  Object.assign(api,{regression,logistic,predict,validation});

  // 11. Data matrices use observations in rows and measurements in columns.
  function variables(X,scale) {
    if (!rectangular(X,2,1,16)||typeof scale!=='boolean') return null;
    const columns=transpose(X),means=columns.map(avg),v=columns.map(centered);
    const scales=v.map(c=>scale ? Math.sqrt(dot(c,c)/(X.length-1)) : 1);
    if (scales.some(s=>!(s>0))) return null;
    const columnsZ=v.map((c,i)=>c.map(x=>x/scales[i]));
    const matrix=columnsZ.map(c=>columnsZ.map(b=>dot(c,b)/(X.length-1)));
    return {matrix,means,scales,columnsZ};
  }
  function covarianceMatrix(X,scale=false) {
    const data=variables(X,scale);
    return data ? data.matrix : null;
  }
  // Symmetric Jacobi eigensolver for small, real covariance matrices.
  function eigensystem(matrix) {
    const n=matrix.length,m=matrix.map(r=>r.slice()),v=seq(n,i=>seq(n,j=>Number(i===j)));
    const threshold=Math.max(...m.map((r,i)=>r[i]))*1e-13;
    for (let k=0;k<60*n*n;k++) {
      let p=0,q=0,big=0;
      for (let i=0;i<n;i++) for (let j=i+1;j<n;j++) {
        if (Math.abs(m[i][j])>big) {big=Math.abs(m[i][j]);p=i;q=j;}
      }
      if (big<=threshold) {
        const order=seq(n,i=>i).sort((i,j)=>m[j][j]-m[i][i]);
        const eigenvalues=order.map(i=>Math.max(0,m[i][i]));
        const vectors=order.map(i=>{
          const col=v.map(r=>r[i]);
          const dominant=col.reduce((a,b)=>Math.abs(a)>=Math.abs(b)?a:b);
          return dominant<0 ? col.map(x=>-x) : col;
        });
        return {eigenvalues,vectors};
      }
      const a=m[p][p],b=m[q][q],cross=m[p][q];
      const theta=.5*Math.atan2(2*cross,b-a), c=Math.cos(theta),s=Math.sin(theta);
      for(let j=0;j<n;j++){
        if(j!==p && j!==q){
          const x=m[j][p],y=m[j][q];
          m[p][j]=m[j][p]=c*x-s*y;
          m[q][j]=m[j][q]=s*x+c*y;
        }
        const x=v[j][p],y=v[j][q];
        v[j][p]=c*x-s*y;v[j][q]=s*x+c*y;
      }
      m[p][p]=a*c*c-2*c*s*cross+b*s*s;
      m[q][q]=a*s*s+2*c*s*cross+b*c*c;
      m[p][q]=m[q][p]=0;
    }
    return null;
  }
  function pca(X,scale=true) {
    const z=variables(X,scale);if (!z) return null;
    const eigen=eigensystem(z.matrix);if (!eigen) return null;
    const total=sum(eigen.eigenvalues);if (!(total>0)) return null;
    return {eigenvalues:eigen.eigenvalues,proportions:eigen.eigenvalues.map(v=>v/total),
      loadings:transpose(eigen.vectors),means:z.means,scales:z.scales,
      scores:transpose(z.columnsZ).map(row=>eigen.vectors.map(v=>dot(v,row)))};
  }
  // Exactly identified standardized one-factor model for three indicators.
  // Cov(i,j)=loading_i*loading_j when measurement errors are uncorrelated.
  function oneFactor(X) {
    if (!rectangular(X,4,3,3)) return null;
    const r=covarianceMatrix(X,true);if (!r) return null;
    const a=r[0][1],b=r[0][2],c=r[1][2];
    if (Math.min(Math.abs(a),Math.abs(b),Math.abs(c))<1e-10 || a*b*c<0) return null;
    const first=Math.sqrt(a*b/c),loadings=[first,a/first,b/first];
    if (loadings.some(x=>Math.abs(x)>=1)) return null;
    return {loadings,uniqueness:loadings.map(x=>1-x*x),correlation:r,df:0};
  }

  // One-way MANOVA, independent groups, Pillai trace with F approximation.
  function manova(groups) {
    if (!arr(groups)||!integer(groups.length,2,64)||!Array.from(groups).every(g=>rectangular(g,2,2,12))) return null;
    const p=groups[0][0].length,q=groups.length-1;
    if (groups.some(g=>g[0].length!==p)) return null;
    const all=groups.flat(),N=all.length,dfError=N-groups.length;
    if (N*p>200000||dfError<p) return null;
    const means=groups.map(g=>transpose(g).map(avg)),overall=transpose(all).map(avg);
    const B=seq(p,i=>seq(p,j=>sum(means.map((m,k)=>groups[k].length*(m[i]-overall[i])*(m[j]-overall[j])))));
    const within=groups.map(g=>transpose(g).map(centered));
    const E=seq(p,i=>seq(p,j=>sum(within.map(g=>dot(g[i],g[j])))));
    if (!solveQR(E,Array(p).fill(0))) return null;
    const T=E.map((row,i)=>row.map((v,j)=>v+B[i][j]));
    const sol=B.map(b=>solveQR(T,b));if(sol.some(v=>!v))return null;
    const s=Math.min(p,q),pillai=sum(sol.map((r,i)=>r[i]));
    if (!(pillai>=0 && pillai<s)) return null;
    const df1=p*q,df2=s*(dfError-p+s);
    const statistic=df2/df1*pillai/(s-pillai);
    return {pillai,statistic,df:[df1,df2],p:fTail(statistic,df1,df2),means};
  }
  Object.assign(api,{covarianceMatrix,pca,oneFactor,manova});

  // 12. Conjugate binomial observations and a Beta(a,b) prior. Quantiles
  // use logarithmic bisection in the lower tail to support small shapes.
  function betaQuantile(p,a,b) {
    if (!probability(p)||!numeric(a)||!numeric(b)||a<=0||b<=0||a+b>1e6) return null;
    if (p===0||p===1) return p;
    const reverse=p>.5;
    if (reverse) {p=1-p;[a,b]=[b,a];}
    let lo=-745,hi=0;
    for(let i=0;i<68;i++) {
      const mid=(lo+hi)/2, q=betaCDF(Math.exp(mid),a,b);
      if (q===null) return null;
      if (q<p) lo=mid; else hi=mid;
    }
    return reverse ? -Math.expm1((lo+hi)/2) : Math.exp((lo+hi)/2);
  }
  function betaBinomial(a,b,k,n,level=.95) {
    if (!numeric(a)||!numeric(b)||a<=0||b<=0||!integer(n,0,1e5)||!integer(k,0,n)||!interior(level)||a+b+n>1e6) return null;
    const priorMean=a/(a+b);
    a+=k;b+=n-k;
    const lower=betaQuantile((1-level)/2,a,b),upper=betaQuantile(1-(1-level)/2,a,b);
    if (lower===null||upper===null) return null;
    return {a,b,priorMean,mean:a/(a+b),level,lower,upper};
  }
  function betaPredictive(k,n,a,b) {
    if (!numeric(a)||!numeric(b)||a<=0||b<=0||!integer(n,0,1e5)||!integer(k,0,n)||a+b+n>1e6) return null;
    const logN=lgamma(n+1)-lgamma(k+1)-lgamma(n-k+1);
    return clamp(Math.exp(logN+logBeta(a+k,b+n-k)-logBeta(a,b)),0,1);
  }
  Object.assign(api,{betaQuantile,betaBinomial,betaPredictive});

  // 06–08 and 13. Local deterministic simulation with independent state
  // per run. The seed must be saved with the design and input order.
  const seeded = seed => integer(seed,1,2147483646);
  function generator(seed) {
    let state=seed;
    function uniform(){state=(48271*state)%2147483647;return state/2147483647;}
    function normal(){return Math.sqrt(-2*Math.log(uniform()))*Math.cos(2*Math.PI*uniform());}
    return {uniform,normal};
  }
  const canSimulate=(size,reps,seed)=>integer(size,1,1e5)&&integer(reps,2,20000)&&size*reps<=2e6&&seeded(seed);
  function sampleMeans(population,n,reps=1000,seed=1) {
    if (!valid(population)||!canSimulate(n,reps,seed)) return null;
    const g=generator(seed);
    const means=seq(reps,()=>avg(seq(n,()=>population[Math.floor(g.uniform()*population.length)])));
    return {means,mean:avg(means),sd:Math.sqrt(ssWithin(means)/(reps-1)),seed,n,reps,
      theoreticalSE:Math.sqrt(ssWithin(population)/(population.length*n))};
  }
  function coverage(mu,sd,n,reps=1000,seed=1,level=.95) {
    if (!numeric(mu)||!numeric(sd)||sd<=0||n<2||!canSimulate(n,reps,seed)||!interior(level)) return null;
    const g=generator(seed),critical=criticalT(n-1,level);
    let covered=0;
    const intervals=seq(reps,()=>{
      const z=seq(n,()=>g.normal()),mid=avg(z), margin=critical*Math.sqrt(ssWithin(z)/(n*(n-1)));
      const hit=Math.abs(mid)<=margin;
      if (hit) covered++;
      return {lower:mu+sd*(mid-margin),upper:mu+sd*(mid+margin),covered:hit};
    });
    return {seed,n,reps,level,covered,rate:covered/reps,intervals,mcse:Math.sqrt(level*(1-level)/reps)};
  }
  function bootstrap(x,reps=1000,seed=1,level=.95) {
    if (!valid(x)||x.length<2||!interior(level)) return null;
    const sims=sampleMeans(x,x.length,reps,seed);
    if (!sims) return null;
    const ordered=sims.means.slice().sort(asc);
    return {seed,reps,level,estimate:avg(x),se:sims.sd,bias:sims.mean-avg(x),means:sims.means,
      lower:percentile(ordered,(1-level)/2),upper:percentile(ordered,1-(1-level)/2)};
  }

  // Null distribution for independent, exchangeable units. Enumerate label
  // assignments or draw them uniformly and include the observed statistic.
  function permutation(x,y,reps=1000,seed=1) {
    if (!valid(x)||!valid(y)) return null;
    const n=x.length,all=x.concat(y),total=all.length,exact=reps==='exact';
    if (exact) {
      if (total>20) return null;
      reps=choose(total,n);
    }
    if (!canSimulate(total,reps,seed)) return null;
    const g=generator(seed),center=avg(all),v=all.map(t=>t-center);
    const observed=avg(x)-avg(y), tolerance=1e-12*Math.abs(observed);
    let extreme=0;
    const order=seq(total,i=>i), dist=[];
    function record(split) {
      const value=avg(split.slice(0,n))-avg(split.slice(n));
      if (Math.abs(value)+tolerance>=Math.abs(observed)) extreme++;
      dist.push(value);
    }
    if (exact) {
      const pick=Array(total).fill(false);
      function visit(pos,left) {
        if (left===0) {
          record(v.filter((_,i)=>pick[i]).concat(v.filter((_,i)=>!pick[i])));return;
        }
        for(let j=pos;j<=total-left;j++){pick[j]=true;visit(j+1,left-1);pick[j]=false;}
      }
      visit(0,n);
    } else {
      for(let b=0;b<reps;b++){
        for(let i=0;i<n;i++){
          const j=i+Math.floor(g.uniform()*(total-i));
          [order[i],order[j]]=[order[j],order[i]];
        }
        record(order.map(i=>v[i]));
      }
    }
    return {seed:exact ? null : seed,reps,exact,statistic:observed,extreme,distribution:dist,
      p:exact ? extreme/reps : (extreme+1)/(reps+1)};
  }
  function monteCarlo(p,reps,seed=1) {
    if (!probability(p)||!canSimulate(1,reps,seed)) return null;
    const g=generator(seed);
    let hits=0;
    for (let i=0;i<reps;i++) if (g.uniform()<p) hits++;
    return {seed,hits,reps,estimate:hits/reps,mcse:Math.sqrt(p*(1-p)/reps)};
  }
  // Random-walk Metropolis with a Gaussian proposal and a standard normal
  // target. Retain the preceding state on rejection, including duplicates.
  function metropolis(draws,step,seed=1,start=0,warmup=100) {
    if (!canSimulate(1,draws,seed)||!numeric(step)||step<=0||!numeric(start)||!integer(warmup,0,20000)) return null;
    const g=generator(seed),chain=[];
    let x=start,accepted=0;
    for(let i=0;i<draws+warmup;i++){
      const proposal=x+step*g.normal();
      if (Math.log(g.uniform())<.5*(x*x-proposal*proposal)) {
        x=proposal;
        if (i>=warmup) accepted++;
      }
      if (i>=warmup) chain.push(x);
    }
    return {seed,draws,step,start,warmup,chain,acceptance:accepted/draws,mean:avg(chain)};
  }
  function splitDiagnostics(chains) {
    if (!rectangular(chains,2,4,20000)||chains.length>32||chains.length*chains[0].length>20000) return null;
    if (chains.some(a=>a.every(v=>v===a[0]))) return null;
    const n=Math.floor(chains[0].length/2);
    const split=chains.flatMap(c=>[c.slice(0,n),c.slice(-n)]);
    // Average tied ranks and transform to Blom normal scores. The folded
    // calculation can reveal scale differences missed by location alone.
    function estimate(values) {
      const rank=ranks(values), scores=new Map();
      const z=rank.map(r=>{
        if (!scores.has(r)) scores.set(r,normalQuantile((r-.375)/(rank.length+.25)));
        return scores.get(r);
      });
      const draws=seq(split.length,i=>z.slice(i*n,(i+1)*n));
      const B=n*ssWithin(draws.map(avg))/(draws.length-1);
      const W=avg(draws.map(ssWithin))/(n-1);
      return W>0 ? Math.sqrt(((n-1)+B/W)/n) : null;
    }
    const data=split.flat(),med=quantile(data,.5);
    const rank=estimate(data),folded=estimate(data.map(x=>Math.abs(x-med)));
    const rhat=rank===null||folded===null ? null : Math.max(rank,folded);
    return {rank,folded,rhat};
  }
  const rhat=chains=>splitDiagnostics(chains)?.rhat??null;
  Object.assign(api,{sampleMeans,coverage,bootstrap,permutation,monteCarlo,metropolis,splitDiagnostics,rhat});

  // 14. Conditional means in a Gaussian random-intercept model with given
  // variances. With unequal group sizes the grand mean is GLS weighted.
  function partialPool(groups,withinSD,betweenSD,grandMean=null) {
    if (!groupList(groups)||!numeric(withinSD)||!numeric(betweenSD)||withinSD<=0||betweenSD<0||
        (grandMean!==null&&!numeric(grandMean))) return null;
    const means=groups.map(avg),residual=withinSD**2, between=betweenSD**2;
    const variance=groups.map(g=>between+residual/g.length);
    if (variance.some(v=>!(v>0))) return null;
    const precision=variance.map(v=>1/v);
    if (grandMean===null) grandMean=dot(precision,means)/sum(precision);
    const weights=variance.map(v=>between/v);
    const pooled=means.map((m,i)=>grandMean+weights[i]*(m-grandMean));
    return {means,grandMean,weights,pooled,withinSD,betweenSD,icc:between/(residual+between)};
  }
  function randomIntercept(groups) {
    if (!groupList(groups)||groups[0].length<2||groups.some(g=>g.length!==groups[0].length)) return null;
    const k=groups.length,n=groups[0].length;
    let within=sum(groups.map(ssWithin))/(k*(n-1));
    const between=Math.max(0,ssWithin(groups.map(avg))/(k-1)-within/n);
    // REML at the zero between-group variance boundary uses all rows.
    if (!between) within=ssWithin(groups.flat())/(n*k-1);
    return partialPool(groups,Math.sqrt(within),Math.sqrt(between));
  }
  function missingSensitivity(values,replacements) {
    if (!arr(values)||!values.length||!valid(replacements)||!Array.from(values).every(v=>absent(v)||numeric(v))) return null;
    const observed=values.filter(numeric),missing=values.length-observed.length;
    const total=sum(observed);
    return {n:values.length,missing,observedMean:avg(observed),scenarios:replacements.map(value=>({
      value,mean:(total+missing*value)/values.length
    }))};
  }
  // Fixed Gaussian predictive check. Simulate entire replicate datasets,
  // then compare their ranges with the observed range.
  function predictiveCheck(values,mu,sd,reps=1000,seed=1) {
    if (!valid(values)||values.length<2||!numeric(mu)||!numeric(sd)||sd<=0||!canSimulate(values.length,reps,seed)) return null;
    const observed=values.reduce((a,b)=>Math.max(a,b))-values.reduce((a,b)=>Math.min(a,b));
    const g=generator(seed), ranges=seq(reps,()=>{
      let lo=Infinity,hi=-Infinity;
      for(let j=0;j<values.length;j++){
        const y=g.normal();lo=Math.min(lo,y);hi=Math.max(hi,y);
      }
      return sd*(hi-lo);
    });
    return {seed,reps,observed,ranges,tail:ranges.filter(x=>x>=observed).length/reps};
  }
  Object.assign(api,{partialPool,randomIntercept,missingSensitivity,predictiveCheck});

  return Object.freeze(api);
});
