/* Labs declare controls and observations. Units, plots and accessible tables
   all use the same observations. No direct storage or scoring in a lab. */
(function(w){
 'use strict';
 const labs=Object.create(null);
 const add=(id,fields,observe)=>{if(labs[id])throw Error('Duplicate lab '+id);labs[id]={fields,observe}};
 const choice=(name,...options)=>({name,options});
 const output=(title,headers,rows,note,plot=null)=>({title,headers,rows,note,plot});
 const bars=(labels,values,unit='count')=>({kind:'bar',labels,values,unit});
 function compare(id,field,headers,rows,notes){
   add(id,[choice(field,...notes.map(n=>n[0]))],([v])=>output(field,headers,rows[v],notes[v][1]));
 }
 const log=[['R1','Coral','B','30'],['R2','Dune','A','50'],['R3','Coral','C','20']];
 add('records',[choice('Group records by','Request','Crew','Telescope')],([i])=>[
   output('Requests',['ID','Crew','Scope','Seconds'],log,'Coral requested two different time slots. Each request appears once.'),
   output('Work by crew',['Crew','Requests','Seconds'],[['Coral',2,50],['Dune',1,50]],'Grouping the same requests produces just two rows. A row now represents a crew.'),
   output('Work by telescope',['Scope','Requests','Seconds'],[['A',1,50],['B',1,30],['C',1,20]],'Three instruments were used. Counting instruments is different from counting crews.')
 ][i]);
 compare('variables','Read a column',['Value','Meaning'],[[['204','North'],['205','South'],['204','North']],[['45 s','Duration'],['15 s','Duration'],['12 s','Duration']],[['Blue','Filter'],['Red','Filter'],['Red','Filter']]],
   [['Instrument','Changing code 204 to 9 leaves the instrument unchanged.'],['Exposure','Twice the seconds means twice the duration.'],['Filter','Labels can be counted. Their average has no physical meaning.']]);
 compare('scale','Compare two values',['Reading','Interpretation'],[[['Fair','Middle'],['Excellent','Highest']],[['10 °C','Cooler'],['20 °C','Warmer']],[['2 s','Shorter'],['6 s','Longer']]],
   [['Rating','The order is clear. The size of a step is unknown.'],['Celsius','The gap is 10 degrees. In kelvin their ratio is quite different.'],['Duration','There is a meaningful zero and a ratio of three.']]);
 add('frame',[choice('Change the invitation list','Day register','All staff','Respondents')],([i])=>output('Staff census',['Shift','Eligible','On list'],[['Day',80, [80,80,26][i]],['Night',40,[0,40,4][i]]],['Night staff cannot be selected.','The combined list includes all 120 people.','Only 30 people supplied responses. No other opinions are known.'][i],bars(['Day','Night'],[[80,0],[80,40],[26,4]][i],'listed people')));
 add('bias',[choice('Sampling rule','Noon kiosk','More at noon','All shifts')],([i])=>{
   const rows=[[[10,0],[8,0]],[[100,0],[80,0]],[[100,100],[80,20]]][i];
   return output('Who had a voice?',['Shift','Asked','Favor access'],['Day','Night'].map((n,j)=>[n,rows[0][j],rows[1][j]]),
    i<2?'80% of contacted people favor early access. The night shift was never asked.':'With equal-sized shifts and full response in this example, only 50% favor early access.',bars(['Day','Night'],rows[0],'people asked'));
 });
 compare('design','Choose treatment assignment',['Interface','Experienced','Novices'],[[['New',9,1],['Old',1,9]],[['New',5,5],['Old',5,5]],[['New',6,4],['Old',4,6]]],
   [['Self-select','The experienced crews mostly chose the new interface.'],['Randomize within experience','Separate random draws within each experience group balance this factor.'],['One random split','A random split need not be perfectly balanced.']]);
 compare('ethics','Choose a release',['Group','Reports'],[[['Night / pilot',1],['Night / other',9],['Day / pilot',15]],[['Night',10],['Day',15]],[['All shifts',25]]],
   [['By role','One rare combination may expose a person.'],['By shift','Combining roles reduces detail and some identification risk.'],['Total only','Publishing the total loses subgroup comparisons but protects small groups better.']]);
 compare('survey','Repair the observer survey',['Invitation frame','Observed','Excluded by frame'],[[['Morning only',40,'Other shifts']],[['Morning only',160,'Other shifts']],[['Registry sample',90,'Nonmembers']]],
   [['Morning poll','One time slot attracts a selective group.'],['Larger poll','The missing shifts are still absent.'],['Full register','Random selection from a complete register includes every member as a possibility. Check nonresponse before making a claim.']]);
 w.StatLabs={add,choice,output,bars,compare,labs};
})(globalThis);
