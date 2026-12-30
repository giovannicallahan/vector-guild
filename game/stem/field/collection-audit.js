/* U12-P01 institute. A finite, synthetic census of scheduled weather readings.
   The benchmark is visible in the simulator only. It is never imputed. */
(function(root){
 'use strict';
 const stations=['Ridge','Valley'],hours=['06','12','18'],schedules=[[1],[0,2],[0,1,2]];
 function audit({schedule=0,repeats=0,release=0}={}){
   for(const [k,v,n] of [['schedule',schedule,3],['repeats',repeats,3],['release',release,2]]){
     if(!Number.isInteger(v)||v<0||v>=n)throw new RangeError(k);
   }
   const census=[],sample=[];
   for(const [i,station] of stations.entries()){
     for(const [j,hour] of hours.entries()){
       const key=station+'-'+hour;
       const raw=[[6,18,12],[10,24,16]][i][j];
       // Version two corrects an identified noon calibration error.
       const adjustment=release&&i===1&&j===1?-6:0;
       const row={key,station,hour,raw,adjustment,value:raw+adjustment};
       census.push(row);
       if(schedules[schedule].includes(j)){
         for(let r=0;r<=repeats;r++)sample.push({...row,copy:r});
       }
     }
   }
   const observed=Array.from(new Map(sample.map(row=>[row.key,row])).values());
   const mean=rows=>rows.reduce((s,row)=>s+row.value,0)/rows.length;
   const missing=census.filter(row=>!observed.some(x=>x.key===row.key)).map(x=>x.key);
   return {metadata:{version:release+1,unit:'°C',zone:'UTC',day:'synthetic day 1',
            key:'station and hour',protocol:'One reading per scheduled station-hour. Ignore retransmissions.'},
           sample,missing,covered:observed.length,target:census.length,
           observedMean:mean(observed),benchmarkMean:mean(census)};
 }
 root.GenesisCollectionAudit=Object.freeze({audit});
 if(typeof module==='object'&&module.exports)module.exports=root.GenesisCollectionAudit;
})(typeof window==='undefined'?globalThis:window);
