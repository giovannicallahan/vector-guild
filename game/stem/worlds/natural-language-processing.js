/* Natural Language Processing · U07-P05. Original miniature corpora.
   Tokenization, ranking and evidence checks are bounded local examples. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const N=(ask,number,unit,why,clue)=>({ask,number,unit,why,clue,numericTolerance:1e-6});
 const value=(ask,n,why,clue='Trace the stated records in order.')=>N(ask,n,'integer',why,clue);
 const count=(ask,n,unit,why,clue='Count the operations described in this trace.')=>N(ask,n,unit,why,clue);
 const make=(ask,correct,b,c,why,clue='Follow the rule shown in the experiment.')=>[ask,correct,b,c,why,clue];
 function Q(i,ask,key,b,c,why,clue='Track the names and values in the question.'){
   const answer=(i+ask.length)%3,options=i%2?[b,c]:[c,b];
   options.splice(answer,0,key);
   return {ask,options,answer,why,clue};
 }
 const work=(scene,...questions)=>({scene,questions});
 const ctrl=(label,...options)=>({label,options:options.map(String),initial:0});
 const step=(label,...args)=>({...ctrl(label,...args),type:'range'});
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const range=(n,f=j=>j)=>Array.from({length:n},(_,i)=>f(i));
 const round=x=>Number(x.toFixed(3));
 const T='#75f5e6',A='#ffd27e',V='#d0b5ff',B='#9fc2de',W='#f8fbff',D='#375f7e',K='#061426',P='#ff9890';
 const escape=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const xy=p=>p.map(round).join(' ');
 const path=(d,color=T,width=4,fill='none',dash='')=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+width+'" fill="'+fill+'" stroke-linecap="round" stroke-linejoin="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
 const seg=(a,b,c,d,e)=>path('M'+xy(a)+'L'+xy(b),c,d,'none',e);
 const disk=([x,y],r,fill='none',s=D,k=2)=>'<circle cx="'+round(x)+'" cy="'+round(y)+'" r="'+round(r)+'" fill="'+fill+'" stroke="'+s+'" stroke-width="'+k+'"/>';
 const pin=(p,c=T)=>disk(p,12,'none',c,1)+disk(p,7,c,K)+disk([p[0]-2,p[1]-2],2,W,'none');
 const label=(x,y,s,c=W,sz=26)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-size="'+sz+'" font-weight="650">'+escape(s)+'</text>';
 const group=(x,y,g,s=1,a=0)=>'<g transform="translate('+xy([x,y])+') rotate('+round(a)+') scale('+s+')">'+g+'</g>';
 const rect=(x,y,width,height,r,fill,stroke='none',widthLine=2)=>'<rect x="'+round(x)+'" y="'+round(y)+'" width="'+round(width)+'" height="'+round(height)+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+widthLine+'"/>';
 const tick=(x,y,width,p,c=T)=>seg([x,y],[x+width,y],D,3)+seg([x,y],[x+width*p,y],c,4)+disk([x+width*p,y],4,W,K,1);

 const instrument=(title,graphic,reading,rows)=>({title,graphic,reading,rows});
 const bool=v=>v?'Yes':'No';
 const seq=[[0,0],[1,0],[1,1],[2,1]];
 const unique=xs=>new Set(xs).size;
 const sum=xs=>xs.reduce((x,y)=>x+y,0);
 const field=(x,y,name,v,c=T,width=217)=>rect(x-width/2,y-38,width,76,12,'#122a44',D)+label(x,y-7,name,B,21)+label(x,y+25,v,c,27);
 const status=(k,n,m,v,p)=>field(495,116,k,n)+field(495,239,m,v,A)+tick(425,177,140,p);
 function table(x,y,w,title,columns,rows,selected=-1,p=1,widths=[]){
   const sizes=widths.length?widths:columns.map(()=>1/columns.length);
   const center=j=>x+w*(sum(sizes.slice(0,j))+sizes[j]/2);
   const h=155/Math.max(rows.length,3);
   let g=rect(x,y,w,231,12,'#091b31',D)+rect(x+1,y+1,w-2,41,10,'#164360')+label(x+w/2,y+29,title,T,24)+
     columns.map((c,j)=>label(center(j),y+67,c,B,20)).join('');
   g+=rows.map((row,i)=>{
     const v=y+74+i*h,active=i===selected;
     return rect(x+3,v,w-6,h-4,5,active?'#523f30':i%2?'#142d45':'#0d2339')+
       row.map((cell,j)=>label(center(j),v+h/2+6,cell,active?A:W,22)).join('');
   }).join('');
   return g+tick(x+14,y+231,w-28,p);
 }
 const left=(title,cols,xs,k,p)=>table(23,64,313,title,cols,xs,k,p);
 const link=(x,y,end,to,p,c=T)=>{
   const d=60;
   const g=path('M'+x+' '+y+'C'+(x+d)+' '+y+' '+(end-d)+' '+to+' '+end+' '+to,c,3);
   const blend=(a,b,c,d)=>a*(1-p)**3+3*b*p*(1-p)**2+3*c*p*p*(1-p)+d*p**3;
   return g+disk([x,y],6,c,K)+pin([blend(x,x+d,end-d,end),blend(y,y,to,to)],c);
 };
 const cycle=(c)=>Number.isSafeInteger(c)&&c>=0?c%180:0;
 function lesson(k,title,goal,cues,predict,justify,settings,seq,note,task,sim,guide,generate){
   const id='U07-P05-C0'+String(k)[0]+'-'+(k%10===4?'CAP':'T0'+k%10);
   const controls=settings.map((c,j)=>({...c,id:'abcd'[j]})),lines=cues.split('|');
   const values=indices=>Object.fromEntries(indices.map((n,j)=>[controls[j].id,n]));
   const trials=seq.slice(1).map(ns=>({values:values(ns),label:ns.map((n,j)=>controls[j].label+' '+controls[j].options[n]).join(' · ')}));
   const read=obj=>controls.map(c=>Number.isInteger(obj?.[c.id])&&c.options[obj[c.id]]!==undefined?obj[c.id]:0);
   const bg='nlparchive'+k;
   const panel='<defs><radialGradient id="'+bg+'" cx="80%" cy="25%" r="88%"><stop stop-color="#453972"/><stop offset=".57" stop-color="#1c2440"/><stop offset="1" stop-color="#070f24"/></radialGradient></defs>'+
    rect(0,0,640,360,0,'url(#'+bg+')')+
    repeat(29,j=>disk([370+j*43%260,55+j*71%231],1+j%2,'#35526f','none'))+
    seg([21,52],[619,52],D,2)+seg([21,302],[619,302],D,2);
   bank[id]={id,city:id,title,goal,subject:'Natural Language Processing',lines,controls,trials,
     prediction:Q(k,...predict),reason:Q(k+1,...justify),guide,
     transfer:i=>generate(cycle(i),false),advanced:i=>generate(cycle(i),true),
     experiment(values){
       const args=read(values),d=sim(...args,1);
       const rows=d.rows.map(([s,v])=>[s,String(v)]);
       return {rows,note,task,ready:true,model:{args}};
     },
     draw({mode='intro',values={},time=0,motion=true}={}){
       const intro=mode==='intro',t=Number.isFinite(time)?Math.min(15.999,Math.max(time,0)):0,j=Math.floor(t/4);
       const p=intro&&motion?t%4/4:1,d=sim(...(intro?seq[j]:read(values)),p);
       return '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 640 360" font-family="system-ui,sans-serif">'+panel+
         label(320,37,d.title,W,28)+d.graphic+
         (intro?repeat(4,a=>seg([133+a*96,332],[203+a*96,332],a===j?T:D,6))+pin([133+j*96+70*p,332],W):label(320,340,d.reading,W,26))+'</svg>';
     }};
 }



 const tokens=(ask,n,why)=>count(ask,n,'tokens',why,'Apply only the specified splitting rule.');
 const docs=(ask,n,why)=>count(ask,n,'documents',why,'Distinguish documents from individual term occurrences.');
 const points=(ask,n,why)=>count(ask,n,'points',why,'Apply the stated scoring rule to each item.');
 const pct=(ask,n,why)=>count(ask,n,'%',why,'Identify which items belong in the denominator.');
 const list=xs=>xs.join(', ');
 const corpus='All passages are fictional observatory records. ';
 const syllables=xs=>xs.join(' · ');
 const match=(xs,x)=>xs.filter(v=>v===x).length;
 const vec=(xs,ys)=>sum(xs.map((v,i)=>v*ys[i]));
 const length=xs=>Math.sqrt(vec(xs,xs));
 const cosine=(x,y)=>vec(x,y)/(length(x)*length(y));
 const tags=(ys,y,p,active=-1)=>{
   const widths=ys.map(s=>Math.max(48,21+String(s).length*15)),n=ys.length,w=sum(widths)+8*(n-1),x=(640-w)/2;
   return ys.map((s,j)=>{
     const x0=x+sum(widths.slice(0,j))+8*j,color=j===active?A:j%2?V:T;
     return rect(x0,y-26,widths[j],52,10,j===active?'#4f382b':'#152d45',color)+label(x0+widths[j]/2,y+8,s,color,23);
   }).join('')+tick(x,y+35,w,p);
 };
 const line=(y,s,c=W,size=24)=>label(320,y,s,c,size);
 const page=(title,a,b,p)=>line(95,title,B,22)+tags(a,143,p)+tags(b,239,p);
 const docQ=i=>Q(i,'Why specify what counts as a document?', 'Boundaries affect how many documents contain a term.','Boundaries always change the individual letters.','Every line must always be a document.','A note, a page or a report can be the counting unit. Declare it before comparing retrieval scores.');
 const tokenQ=i=>Q(i,'What makes two token counts comparable?', 'Apply the same explicit split and normalization policy.','Assume every model uses one word per token.','Strip the meaning from both examples.','Tokens are units created by a rule. Different tokenizers may produce different counts from identical text.');
 const vocabQ=i=>Q(i,'Why can a repeated word add no new vocabulary entry?', 'Vocabulary counts distinct token forms under the chosen rule.','Repeated words are removed from the sentence.','All words share one ID.','A token occurrence contributes to length. Only a new type expands the vocabulary.');
 const scriptQ=i=>Q(i,'What do different token counts for paired labels establish?', 'The chosen rule segments these strings differently.','The longer token sequence always contains more meaning.','One writing system always needs fewer tokens.','Spelling and segmentation affect token count. The examples cannot rank languages or establish a universal model cost.');

 const logs=['moon ice','ring ice','moon ring','ring ring'];
 lesson(11,'Where a document ends','Change document boundaries while preserving the words and distinguish document hits from occurrence counts.',
  'A survey log arrives in pieces.|Bind adjacent lines into one document.|Look for another recurring term.|Do the same words yield different counts?',
  make('Is each word necessarily its own document?', 'No, the collection defines its own boundaries.','Yes, each word must be searchable alone.','Only when a word repeats.','A document is the unit to be indexed or returned.'),
  make('Can repeated hits in one document count once?', 'Yes, when measuring document frequency.','No, every occurrence must be a new document.','Only when the term starts the document.','The number of documents and the number of matching tokens are distinct.'),
  [ctrl('Group lines','One each','Pairs','All four'),ctrl('Term','ring','moon')],seq,
  corpus+'Four lines appear in order. Group consecutive lines as one document each, pairs or a single report. Lowercase space-separated words are tokens here. Count occurrences and documents containing the selected term independently.',
  'Pair the lines and compare document hits with occurrences. Try both terms, then bind all lines together. Explain what changed.',
  (a,b,p)=>{
    const k=[1,2,4][a],q=b?'moon':'ring',total=match(logs.join(' ').split(' '),q);
    const groups=range(4/k,j=>logs.slice(j*k,j*k+k).join(' ')),hits=groups.filter(x=>x.split(' ').includes(q)).length;
    const g=repeat(groups.length,j=>rect(28,67+j*55*k,306,55*k-6,9,'#112e48',j%2?V:T))+
      logs.map((s,j)=>label(181,102+j*55,s,s.includes(q)?A:B,23)).join('')+status('Occurrences',total,'Documents hit',hits,p);
    return instrument('Find “'+q+'”',g,groups.length+(groups.length===1?' document':' documents'),
      [['Term',q],['Documents',groups.join(' / ')],['Occurrences',total],['Document hits',hits]]);
  },[docQ(1)],(i,r)=>{
    const n=i+3,h=i%3+2;
    return work('An archive contains '+n+' two-line reports. In each report the word ring occurs '+h+' times on each line. Count each '+(r?'line':'report')+' as a document.',
      docs('Documents containing ring?',n*(r?2:1),'Every line has a hit. Use the declared document boundary.'),tokens('Total ring occurrences?',2*n*h,'Every occurrence counts, regardless of boundaries.'),docQ(i));
  });

 const snippets=['sky-map now','moon, ring','ice-core, sky'];
 const pieces=(s,split)=>split?s.match(/[a-z]+|[,-]/g):s.split(' ');
 lesson(12,'One mark, two policies','Compare a whitespace rule with an explicit punctuation rule on identical notes.',
  'A short label reaches the archive.|A comma meets the next label.|Separate punctuation into its own tokens.|What happens to the hyphenated name?',
  make('Is a hyphen guaranteed to become a separate token?', 'No, it depends on the splitting rule.','Yes, always.','No punctuation can be a token.','Compare the exact policies rather than assuming a universal word boundary.'),
  make('Does splitting punctuation require dropping it?', 'No, it can become its own token.','Yes, punctuation is never stored.','Only commas must disappear.','The policy here retains each punctuation mark.'),
  [ctrl('Note',...snippets),ctrl('Rule','Spaces','Separate marks')],seq,
  'Spaces splits only at spaces. Separate marks yields runs of letters and a separate token for every comma and hyphen. Neither rule emits space tokens. The original line stays unchanged. These are demonstration rules for the displayed notes.',
  'Read the comma as part of a token, then split it out. Count the pieces of the note containing both marks, without discarding either.',
  (a,b,p)=>{
    const s=snippets[a],xs=pieces(s,b);
    const g=line(108,s,W,32)+line(171,b?'Separate marks':'Spaces',B,22)+tags(xs,234,p);
    return instrument('From characters to tokens',g,xs.length+' tokens',
      [['Source',s],['Policy',b?'Separate marks':'Spaces'],['Tokens',syllables(xs)],['Count',xs.length]]);
  },
  [tokens('Separate punctuation. How many tokens in “red-moon, sky” when each punctuation mark counts?',5,'Red, the hyphen, moon, the comma and sky form five pieces.'),tokenQ(1)],
  (i,r)=>{
    const n=i+3,h=2+i%3;
    return work('There are '+(n+h)+' space-separated labels. Exactly '+h+' contain one internal hyphen joining two letter runs. The rest are single runs.'+(r?' Every label also ends with one comma.':' There is no other punctuation.')+' Separate every punctuation mark as its own token.',
      tokens('How many tokens?',n+3*h+(r?n+h:0),'Each hyphenated label becomes three pieces. Each comma contributes one more.'),tokenQ(i));
  });

 const streams=[['Moon','moon','ice','ice'],['Sky','sky','Sky','ring'],['Ice','Ring','ice','ring']];
 lesson(13,'A dictionary for the log','Create a vocabulary in order of first appearance and compare case-sensitive and lowercased IDs.',
  'A token receives its first number.|A repeated form reuses a number.|Now ignore differences in letter case.|Which dictionary entries have merged?',
  make('Does each occurrence require a fresh token ID?', 'No, the same form can reuse its ID.','Yes, length and vocabulary are identical.','Only the last form can repeat.','A vocabulary maps each distinct form to an identifier.'),
  make('Is ignoring uppercase letters always harmless?', 'No, case can distinguish names and ordinary words.','Yes, spelling cannot affect meaning.','Yes, fewer entries always improve interpretation.','Normalization trades consistency against potentially useful distinctions.'),
  [ctrl('Log','A','B','C'),ctrl('Case','Retain','Lowercase')],seq,
  'Read from left to right. Assign IDs starting at one. Reuse the same ID for an identical normalized form. If Lowercase is selected, transform each form before assigning any IDs.',
  'Find the first repeated ID. Change the case rule, then compare the number of occurrences with the number of vocabulary entries.',
  (a,b,p)=>{
    const raw=streams[a],xs=raw.map(s=>b?s.toLowerCase():s),v=[...new Set(xs)],ids=xs.map(s=>v.indexOf(s)+1);
    return instrument((b?'Lowercase':'Retain case')+'   ·   log '+'ABC'[a],page(raw.join(' '),xs,ids,p),v.length+' vocabulary entries',
      [['Log',list(raw)],['Case',b?'Lowercase':'Retain'],['Vocabulary',list(v)],['Token IDs',list(ids)],['Entries',v.length]]);
  },
  [count('Lowercase the sequence “Moon moon Sky sky”. Distinct entries?',2,'entries','The repeated forms collapse into two vocabulary entries.'),vocabQ(1)],
  (i,r)=>{
    const n=i+5,h=2+i%3;
    return work('There are '+n+' distinct lowercase words. Exactly '+h+' of them also occur with an uppercase first letter. Other repeats use identical spelling. Build a '+(r?'case-sensitive':'lowercased')+' vocabulary.',
      count('Vocabulary size?',n+(r?h:0),'entries','Capitalized versions are additional types only when case is retained.'),vocabQ(i));
  });

 const paired=[['Mars','火星'],['Earth','地球'],['Moon','月球']];
 lesson(14,'Two scripts, one catalog','Compare paired English and Chinese object names using two explicitly limited segmentation rules.',
  'One object has two written labels.|Choose another pair from the catalog.|Split the labels into individual characters.|Can token counts measure how much they mean?',
  make('Can two labels for the same object have different character counts?', 'Yes, writing systems and spellings differ.','No, every translation preserves length.','Only if one name is incorrect.','A name’s length cannot determine the complexity of its referent.'),
  make('Is splitting at spaces a general Chinese word segmenter?', 'No, words can be written without intervening spaces.','Yes, each line is one word.','Yes, every character is always a whole word.','Natural-language boundaries depend on the writing system and context.'),
  [ctrl('Object','Mars','Earth','Moon'),ctrl('Rule','Spaces','Code points')],seq,
  'Each pair names one object. Neither label has a space. Spaces treats each whole label as one piece. Code points makes one token per Unicode code point. These simple labels have no combining marks. General visible characters can contain multiple code points. Real language models can split text differently.',
  'Compare both policies on Earth. Repeat with Moon. Explain why neither the count nor the absence of spaces tells us how many concepts a label expresses.',
  (a,b,p)=>{
    const [en,zh]=paired[a],split=s=>b?Array.from(s):s.split(' '),x=split(en),y=split(zh);
    const g=line(95,'English   ·   '+en,B,21)+tags(x,137,p)+line(207,'Chinese   ·   '+zh,B,21)+tags(y,253,p);
    return instrument(b?'One piece per code point':'Split only at spaces',g,'English '+x.length+'   ·   Chinese '+y.length,
      [['English',en],['Chinese',zh],['Rule',b?'Code points':'Spaces'],['English pieces',syllables(x)],['Chinese pieces',syllables(y)],['English count',x.length],['Chinese count',y.length]]);
  },
  [tokens('With one token per code point, how many tokens does 火星 produce? Both printed characters are single code points.',2,'Each of these characters occupies one code point.'),scriptQ(1)],
  (i,r)=>{
    const n=i+5,h=i%3+2;
    return work('Compare '+n+' Mars entries with '+h+' Earth entries. Each label occupies its own record. English labels have four and five code points respectively. Each paired Chinese label has two. No label contains spaces. '+(r?'Count code points individually.':'Split each record only at spaces.'),
      tokens('English token count?',r?4*n+5*h:n+h,'Count each record once for Spaces or count its specified code points.'),tokens('Chinese token count?',r?2*(n+h):n+h,'The same rule applies to both catalogs.'),scriptQ(i));
  });


 const termQ=i=>Q(i,'What does the bag of terms lose?', 'The order of the words','The number of repeated terms','Every vocabulary entry','A count vector keeps the number of appearances in each dimension. Reordering tokens alone cannot change it.');
 const idfQ=i=>Q(i,'Why count a document only once for this rarity weight?', 'The weight describes how widely the term is distributed.','Repeated words cannot appear in a document.','The weight is just the raw token count.','Document frequency counts records with at least one occurrence. Repetition inside a record affects term frequency separately.');
 const cosQ=i=>Q(i,'Why does doubling every coordinate leave cosine unchanged?', 'Direction stays fixed and the length factor cancels.','Doubling always makes a vector perpendicular.','A cosine score counts all tokens.','For nonzero vectors, multiplying by a positive scalar rescales both the dot product and the denominator equally.');
 const rankQ=i=>Q(i,'What still needs checking after ranking?', 'Whether the retrieved passage supports the requested meaning','Whether the top passage has the most characters','Whether every rare word is true','A high lexical score proposes a candidate passage. Read it in context and check the specific claim.');
 const bag=[['ring','ice','ring','sky'],['ice','ring','sky','ring'],['sky','sky','ice','ice']];
 lesson(21,'Counts without order','Build a term frequency vector, compare a reordering and locate the information the vector discards.',
  'Count each term in the note.|The next note rearranges those terms.|Trace a different word through both.|Can the counts recover the original order?',
  make('Can different sequences have identical count vectors?', 'Yes, when their token counts agree.','No, a count identifies every position.','Only if the vocabulary is empty.','A bag of words retains frequencies and loses order.'),
  make('Does a term have to occur in every document?', 'No, absent terms receive zero here.','Yes, use one when it is absent.','Only when a word is common.','The same vector coordinates are used for each note.'),
  [ctrl('Note','A','B','C'),ctrl('Trace','ring','ice')],seq,
  'Each dimension counts one lowercase term. Use the same order of dimensions for every line. This is raw term frequency, without weighting by document length or position.',
  'Compare A with B and identify what changed. Then trace the missing term on C. Try reconstructing the original wording from the counts alone.',
  (a,b,p)=>{
    const xs=bag[a],names=['ring','ice','sky'],v=names.map(t=>match(xs,t));
    const g=tags(xs,112,p)+names.map((s,j)=>field(127+j*193,230,s,v[j],j===b?A:T,164)).join('');
    return instrument('Note '+'ABC'[a]+'   ·   trace '+names[b],g,'Count vector   ·   '+list(v),
      [['Note',xs.join(' ')],['Order',list(names)],['Counts',list(v)],['Trace',names[b]],['Occurrences',v[b]]]);
  },[termQ(1)],(i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A note contains '+n+' copies of ring and '+h+' copies of ice. '+(r?'Replace two occurrences of ring with ice.':'Reverse the order without changing words.'),
      tokens('Count of ring?',n-(r?2:0),'Only replacing terms changes their counts.'),tokens('Count of ice?',h+(r?2:0),'A replacement adds as many instances as it removes from the other term.'),termQ(i));
  });

 lesson(22,'How rare is the clue?','Compute inverse document frequency and distinguish repeated occurrences from broad coverage.',
  'A clue appears in one document.|More documents now contain the clue.|Repeat it inside each matching note.|What determines the rarity weight?',
  make('If every document has the term, is it distinctive here?', 'No, its unsmoothed rarity weight is zero.','Yes, it is unique to one record.','Yes, its weight is infinite.','The ratio of total documents to matching documents is one.'),
  make('Can repeating a term within one document change its document frequency?', 'No, the set of matching documents stays fixed.','Yes, every copy adds a document.','Only for single-letter terms.','A record with several hits still counts once in this denominator.'),
  [ctrl('Documents hit','1','2','4','8'),ctrl('Copies per hit','1','3')],[[0,0],[2,0],[2,1],[3,1]],
  'Use unsmoothed IDF = log₂(N / df). N is the number of documents and df is the number containing the term. The logarithm is the exponent of two that gives the ratio. The archive contains eight documents. Dots show occurrences.',
  'Increase the number of matching documents while holding copies fixed. Triple the copies without adding documents. Explain why a universal term receives zero.',
  (a,b,p)=>{
    const n=2**a,k=1+2*b,idf=Math.log2(8/n);
    const g=repeat(8,j=>{
      const x=38+j%4*81,y=80+107*Math.floor(j/4);
      return rect(x,y,68,91,9,j<n?'#123f50':K,j<n?T:D)+label(x+34,y+30,j+1,W,21)+
        (j<n?repeat(k,q=>disk([x+34+17*(q-(k-1)/2),y+62],6,A,K,1)):'');
    })+status('Documents hit',n,'IDF',idf,p);
    return instrument(k+(k===1?' copy':' copies')+' per hit',g,'log₂(8 / '+n+') = '+idf,
      [['Documents',8],['Documents hit',n],['Copies per hit',k],['Occurrences',n*k],['IDF',idf]]);
  },
  [value('In 16 documents, four have the term. What is log₂(16 / 4)?',2,'The ratio is four, which is two squared.'),idfQ(1)],
  (i,r)=>{
    const n=i+4,h=2+i%3,c=2+i%4;
    return work('In a collection of '+(n*2**h)+' notes, a term appears in '+n+' notes, with '+c+' copies per matching note. '+(r?'Double the collection by adding equally many notes with no hits.':'Keep the collection fixed.')+' Use unsmoothed base-two IDF.',
      tokens('Occurrences in the full collection?',n*c,'Each matching note contributes the stated copies.'),value('Final IDF?',h+Number(r),'The exponent of two in the total-to-matching ratio is the weight.'),idfQ(i));
  });

 const axes=(q,d,p)=>{
   const scale=192/Math.max(...q,...d),at=([x,y])=>[65+scale*x,267-scale*y];
   const arrow=(v,c,j)=>seg([65,267],at(v),c,j?4:8,j?'10 6':'')+disk(at(v.map(x=>x*p)),j?8:12,'none',c,3);
   return seg([65,62],[65,267],B,3)+seg([65,267],[323,267],B,3)+arrow(q,T,0)+arrow(d,A,1)+label(33,81,'y',B,21)+label(321,291,'x',B,21);
 };
 const coords=[[3,4],[6,8],[4,3]];
 lesson(23,'Directions in the archive','Use cosine similarity to compare term-count directions separately from document length.',
  'A query points through term space.|Double the counts in the note.|Turn the query toward another term.|Which change affects the angle?',
  make('Does a larger dot product always imply a smaller angle?', 'No, vector lengths also affect the dot product.','Yes, length never matters.','Only when both vectors are zero.','Cosine divides the dot product by both nonzero lengths.'),
  make('Can a zero vector have this cosine score?', 'No, its length makes the denominator zero.','Yes, its direction is always horizontal.','Yes, it matches everything exactly.','A retrieval engine must explicitly handle an empty representation.'),
  [ctrl('Document vector','3, 4','6, 8','4, 3'),ctrl('Query vector','3, 4','1, 0')],seq,
  'The horizontal coordinate is ring count and the vertical is ice count. Compare the solid query vector and dashed document vector using cosine = dot product / (query length × document length). Each diagram scales both axes together to fit the pair.',
  'Double both document counts. Watch the raw dot product change. Switch to a query containing only ring. Compare both scores.',
  (a,b,p)=>{
    const q=b?[1,0]:[3,4],d=coords[a],c=round(cosine(q,d));
    return instrument('Query '+list(q)+'   ·   note '+list(d),axes(q,d,p)+status('Dot product',vec(q,d),'Cosine',c,p),'x ring   ·   y ice',
      [['Query',list(q)],['Document',list(d)],['Lengths',list([length(q),length(d)])],['Dot product',vec(q,d)],['Cosine',c]]);
  },
  [pct('The query is (1, 0). The note is (3, 4) with length five. Express cosine as a percent.',60,'Divide the dot product three by the length product five.'),cosQ(1)],
  (i,r)=>{
    const n=i+3;
    return work('A document has coordinates ('+(3*n)+', '+(4*n)+') and length '+(5*n)+'. The query is '+(r?'(0, 1)':'(1, 0)')+' with length one.',
      value('Dot product?',n*(r?4:3),'Multiply corresponding coordinates and add.'),pct('Cosine as a percent?',r?80:60,'Divide the dot product by both lengths and express it as percent.'),cosQ(i));
  });

 lesson(24,'Which log leads the search?','Compare an unweighted keyword count with a rarity-weighted rank, then inspect the meaning of the selected passage.',
  'A query asks about ring ice.|An equipment note repeats one keyword.|Weight each term by its rarity.|Which note actually answers the question?',
  make('Can a frequently repeated word dominate a raw score?', 'Yes, every occurrence adds to it.','No, raw counts ignore repeats.','Only when the query is empty.','A count can reward repetition without relevance.'),
  make('Does a high lexical score prove the answer?', 'No, the meaning still needs checking.','Yes, matching spelling is enough.','Only if the score is above ten.','The term ring has more than one sense.'),
  [ctrl('Equipment mentions','2','3','5'),ctrl('Ranking','Raw frequency','TF × IDF')],seq,
  corpus+'Query terms are ring and ice. In eight notes ring appears in four and ice in one. For this query sum raw term counts or multiply each count by log₂(8 / df) first. This is a weighted sum without length normalization. A describes a mounting ring. B says ice was observed in the planetary ring. Ties are shown explicitly.',
  'Compare the raw winner with three equipment mentions and the weighted winner at the same setting. Check what happens when repetition becomes stronger.',
  (a,b,p)=>{
    const n=[2,3,5][a],k=b?3:1,x=n,y=1+k;
    const g=left('Term counts',['Note','ring','ice'],[['A',n,0],['B',1,1]],-1,p)+status('A score',x,'B score',y,p);
    return instrument(b?'Sum of TF × IDF':'Raw keyword count',g,x===y?'Tie':(x>y?'A':'B')+' ranks first',
      [['Equipment A','ring × '+n],['Planet B','ring × 1, ice × 1'],['Weights, ring and ice',list([1,k])],['A score',x],['B score',y],['First',x===y?'Tie':x>y?'A':'B']]);
  },
  [points('A note has two ring hits worth one each and one ice hit worth three. Total weighted score?',5,'Double the first weight, then add the second.'),rankQ(1)],
  (i,r)=>{
    const n=i+5,h=i%3+2;
    return work('Query terms are ring and ice. Note A has '+(n+h)+' ring hits only. B has '+n+' ring hits and '+h+' ice hits. Assign ring weight one and ice weight '+(r?'three':'one')+'. Sum weighted counts.',
      points('A score?',n+h,'A contains only the first term.'),points('B score?',n+h*(r?3:1),'Multiply each count by its weight before summing.'),
      Q(i,'Which note leads?',r?'B':'Tie',r?'Tie':'B','A','The raw totals agree. Larger weight on ice rewards B.'),rankQ(i));
  });

 const embeddingQ=i=>Q(i,'What can a nearby vector indicate?', 'Similarity under this particular representation','Proof that two words are interchangeable in every sentence','Proof of a true physical relationship','A vector represents selected information. Training data or chosen coordinates determine which kinds of similarity are visible.');
 const contextQ=i=>Q(i,'Why can a wider context change the interpretation?', 'It can include useful clues or irrelevant material.','A larger window is always correct.','A word has exactly one meaning in all contexts.','A nearby token can resolve ambiguity, but a distant one may describe a different object.');
 const senseQ=i=>Q(i,'What should a tie in this cue rule trigger?', 'Ask for context or show both candidate senses.','Treat the first sense as verified.','Invent another observation.','The rule lacks enough distinguishing evidence to make a unique choice.');
 const retrieveQ=i=>Q(i,'What must be checked after selecting a likely sense?', 'Read the retrieved passage for direct evidence about that meaning.','Reuse any sentence containing the term.','Assume similar vectors prove the entire claim.','Disambiguation narrows the search. A specific answer still needs support.');
 const embedding=[[4,0],[2,2],[0,4]];
 lesson(31,'A coordinate for meaning','Use two hand-built semantic coordinates and distinguish representation similarity from evidence.',
  'A word occupies two semantic coordinates.|Another word sits between two groups.|Switch the reference to telescope hardware.|What kind of similarity can we infer?',
  make('Do all real word embeddings have two named axes?', 'No, these axes were chosen for the example.','Yes, every coordinate is a dictionary definition.','Only rare words have many coordinates.','Learned vectors often have many interacting coordinates without simple human labels.'),
  make('Can vector proximity certify a statement?', 'No, it only reflects the representation.','Yes, nearby words prove the same facts.','Only for words with identical spelling.','Similarity can help search without verifying truth.'),
  [ctrl('Term','orbit','ring','bolt'),ctrl('Reference','Sky','Hardware')],seq,
  'These are illustrative embeddings with hand-set coordinates for sky and hardware association. Sky is (1, 0) and Hardware is (0, 1). Compare by dot product. The solid ray is the reference. The dashed ray is the selected term. Learned embeddings generally have many latent dimensions.',
  'Compare ring with both references and then inspect a word at one extreme. Explain what its two dot products do and do not show.',
  (a,b,p)=>{
    const ref=b?[0,1]:[1,0],word=['orbit','ring','bolt'][a],v=embedding[a];
    return instrument(word+'   ·   '+(b?'hardware':'sky'),axes(ref,v,p)+status('Term vector',list(v),'Dot product',vec(ref,v),p),'x sky   ·   y hardware',
      [['Term',word],['Vector',list(v)],['Reference',list(ref)],['Product',vec(ref,v)]]);
  },
  [value('Term vector (2, 3), reference (1, 0). What is the dot product?',2,'Only the first coordinate contributes.'),embeddingQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A term vector is ('+n+', '+(n+h)+'). Compare it with the reference '+(r?'(1, 2)':'(2, 0)')+' by dot product.',
      value('Similarity score?',r?3*n+2*h:2*n,'Multiply corresponding coordinates and sum.'),embeddingQ(i));
  });

 const cues=s=>['ice','orbit','planet'].includes(s)?1:['bolt','mount','lens'].includes(s)?-1:0;
 const readings=[['ice','near','ring','by','planet'],['lens','bolt','ring','near','ice'],['orbit','ice','ring','by','mount']];
 const sense=v=>v>0?'Planet':v<0?'Hardware':'Unsure';
 const inspect=xs=>({sky:xs.filter(v=>cues(v)>0).length,hardware:xs.filter(v=>cues(v)<0).length});
 const clues='Count ice, orbit and planet as sky clues and bolt, mount and lens as hardware clues. Other tokens vote for neither. ';
 lesson(32,'The neighboring clues','Change a context window around an ambiguous token and inspect exactly which clues enter the score.',
  'A single word needs nearby evidence.|Another note offers a different clue.|Widen the window around the word.|Which clues now influence the score?',
  make('Does a one-token window include a clue two words away?', 'No, the chosen radius excludes it.','Yes, all words are always counted.','Only when the clue is a noun.','A window of radius one includes the immediate neighbors.'),
  make('Does a distant clue always refer to this word?', 'No, the rule can include unrelated material.','Yes, all nearby words share one topic.','Only capitalized words have context.','The window is a deliberately limited approximation.'),
  [ctrl('Fragment','A','B','C'),ctrl('Radius','1','2')],seq,
  clues+'The central token ring is excluded. Only words within the selected number of positions on either side contribute. These are short synthetic token sequences. The score is sky clues minus hardware clues.',
  'Compare the two immediate neighbors with all four neighbors. Explain why the wider window helps in one fragment but introduces competing evidence in another.',
  (a,b,p)=>{
    const xs=readings[a],selected=xs.filter((_,j)=>Math.abs(j-2)<=b+1&&j!==2),{sky,hardware}=inspect(selected);
    return instrument('Radius '+(b+1)+' around ring',tags(xs,105,p,2)+line(194,'Included neighbors',B,22)+tags(selected,246,p),'Sky '+sky+'   ·   hardware '+hardware,
      [['Fragment',list(xs)],['Radius',b+1],['Neighbors',list(selected)],['Sky clues',sky],['Hardware clues',hardware],['Score',sky-hardware]]);
  },
  [value('The immediate neighbors of ring are ice and bolt. Sky is +1 and hardware is −1. Net score?',0,'The two opposing clues offset each other.'),contextQ(1)],
  (i,r)=>{
    const n=i+4,h=2+i%3;
    return work('Across several fragments the selected windows contain '+(n+h)+' sky clues and '+h+' hardware clues.'+(r?' Widening the windows adds one sky and three hardware clues.':' Keep the windows fixed.')+' Score sky minus hardware.',
      points('Net score?',n-(r?2:0),'Only included clues contribute. Use a negative sign for each hardware clue.'),contextQ(i));
  });

 const fragments=[['ice','ring','orbit'],['mount','ring','lens'],['ice','ring','bolt']];
 lesson(33,'The ambiguous ring','Compare an unsupported default with a cue-based interpretation and identify a tie that needs more evidence.',
  'The catalog has two possible meanings.|One note describes telescope hardware.|Now let local evidence choose.|When is the meaning still unresolved?',
  make('Is the spelling ring enough to select a meaning?', 'No, the same form has several senses.','Yes, it can only name a planet feature.','Only if the text is short.','The printed form is shared by both topics.'),
  make('Is a fixed default independent evidence?', 'No, it always returns the same answer.','Yes, a preset answer proves the meaning.','Only when the model is uncertain.','A default can be evaluated as a baseline but does not inspect the context.'),
  [ctrl('Fragment','Orbit','Mount','Mixed'),ctrl('Rule','Default planet','Vote from clues')],seq,
  clues+'The baseline says Planet every time. The context rule selects the larger clue count and reports Unsure on a tie. This is a transparent demonstration of ambiguity rather than a learned language model.',
  'Find the fragment that overturns the default. Switch to Mixed and locate the reason the context rule cannot make a unique decision.',
  (a,b,p)=>{
    const xs=fragments[a],{sky,hardware}=inspect(xs),result=b?sense(sky-hardware):'Planet';
    const g=tags(xs,110,p,1)+field(152,227,'Planet clues',sky,T)+field(487,227,'Hardware clues',hardware,A);
    return instrument(b?'Context vote':'Default planet',g,'Decision   ·   '+result,
      [['Fragment',list(xs)],['Rule',b?'Context':'Default'],['Sky clues',sky],['Hardware clues',hardware],['Decision',result]]);
  },
  [senseQ(1)],(i,r)=>{
    const n=3*i+4,h=i%3+2;
    return work('A clue rule gives one vote per recognized token. A note has '+n+' sky clues and '+(n+h)+' hardware clues.'+(r?' A second excerpt adds '+h+' sky clues only.':' No additional clues enter.')+' Count all recognized clues.',
      tokens('Total recognized clues?',2*n+h+(r?h:0),'Count all votes, even those that cancel.'),
      Q(i,'Which outcome follows from majority with ties deferred?',r?'Unsure':'Hardware',r?'Hardware':'Unsure','Planet','Compare the two totals. Equal support leaves the decision unresolved.'),senseQ(i));
  });

 const passages=['Ice traces the outer ring.','A bolt holds the lens ring.'];
 lesson(34,'Choose the right ring','Interpret an ambiguous query and inspect the relevant passage before deciding whether to answer.',
  'Both archive notes mention a ring.|A lens changes the likely meaning.|Retrieve the matching hardware passage.|Can the last query be resolved?',
  make('Can the word ring alone distinguish these passages?', 'No, both contain the same term.','Yes, the longer passage always wins.','Only if the query is capitalized.','The two archive entries use distinct senses of a shared word.'),
  make('Is retrieval sufficient to support an additional claim?', 'No, verify each requested detail in the passage.','Yes, any matching word provides full support.','Only for short sentences.','The passage can support one detail while saying nothing about another.'),
  [ctrl('Query','ice ring','lens ring','ring'),ctrl('Search','Shared word only','Use context')],seq,
  corpus+'P says “Ice traces the outer ring.” H says “A bolt holds the lens ring.” The baseline matches ring alone and returns both. Context search uses ice or lens to choose the related sense, leaving a bare ring unresolved.',
  'Compare both methods on the equipment query. Recover the planetary passage. Remove the clue and decide which clarification would help.',
  (a,b,p)=>{
    const q=['ice ring','lens ring','ring'][a],picked=b&&a<2?a:-1;
    const g=line(97,'Query   ·   '+q,A,25)+passages.map((s,j)=>rect(58,132+86*j,524,63,9,K,j===picked?T:D,j===picked?4:2)+line(172+j*86,'PH'[j]+'   '+s,j===picked?T:W,23)).join('')+tick(86,293,468,p);
    return instrument(b?'Context search':'Shared word only',g,picked<0?'Both returned   ·   clarify':'Read passage '+'PH'[picked],
      [['Query',q],['Search',b?'Context':'Shared word'],['Passage P',passages[0]],['Passage H',passages[1]],['Unique choice',picked<0?'None':'PH'[picked]]]);
  },
  [Q(1,'Query “lens ring”. P reports ice in a planetary ring. H says a bolt holds the lens ring. Which supports the equipment sense?', 'H','P','Both equally','Only H discusses equipment.'),retrieveQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('The archive contains '+n+' notes with ice and ring, '+h+' with lens and ring and three with ring alone. Groups are disjoint. Search for '+(r?'lens':'ice')+' ring. The baseline returns every ring note. Context search requires both query tokens.',
      docs('Baseline returns?',n+h+3,'Every group contains ring.'),docs('Returns with both tokens?',r?h:n,'Only one group contains the requested companion word.'),retrieveQ(i));
  });

 const lmQ=i=>Q(i,'Does the most frequent continuation establish a true fact?', 'No, the count describes patterns in the corpus.','Yes, the commonest next word is proof.','Only when there are three possible tokens.','A conditional token probability measures observed usage. Check factual claims against independent evidence.');
 const attentionQ=i=>Q(i,'What does the largest attention weight mean here?', 'That position has the largest coefficient in this mixture.','Its token must be true.','It is necessarily the next generated token.','The output depends on the values as well as the weights. Attention weights alone cannot verify a claim.');
 const positionQ=i=>Q(i,'What does an unordered token count miss in this example?', 'Which object acts on which other object','Whether the token moon appears','The number of tokens','Changing the order can reverse roles while preserving every token count.');
 const distributionQ=i=>Q(i,'What limits the next-token estimate?', 'It only describes observed continuations under this counting rule.','Every absent token is impossible in the language.','The largest bar proves a future observation.','Unseen continuations get zero under unsmoothed counts. This is a model limitation.');
 const distributions=[[6,3,1],[1,5,4],[2,2,6]],next=['rises','fades','sets'];
 const plotNext=(xs,p,active=-1)=>xs.map((n,j)=>{
   const x=122+198*j,h=150*n/Math.max(...xs);
   return rect(x-42,255-h*p,84,h*p,9,j===active?A:j===0?T:V)+label(x,242-h,n+'%',W,24)+label(x,290,next[j],j===active?A:W,22);
 }).join('');
 lesson(41,'The token that follows','Estimate conditional next-token probabilities from recorded adjacent word pairs.',
  'Choose the word that came just before.|Another context has different continuations.|Look closely at one possible ending.|How often did this pair occur?',
  make('Is every possible continuation represented here?', 'No, only observed examples determine these counts.','Yes, a short archive covers all language.','Yes, when the bars sum to one.','A distribution over recorded continuations does not guarantee exhaustive coverage.'),
  make('Which count is the denominator?', 'All recorded continuations after this context','All appearances of the next word anywhere','The number of letters in the context','Condition on the specified previous token.'),
  [ctrl('Previous','moon','glow','sun'),ctrl('Inspect','rises','sets')],seq,
  corpus+'A bigram is a pair of consecutive tokens. For each previous token there are ten recorded next tokens. Divide the count of a pair by the total continuations of that previous token. There is no smoothing or other context in this model.',
  'Change the previous word and follow rises. Inspect sets under each previous word. Identify which frequency is conditional on the chosen context.',
  (a,b,p)=>{
    const xs=distributions[a],prev=['moon','glow','sun'][a],j=2*b;
    return instrument('After '+prev+'   ·   inspect '+next[j],plotNext(xs.map(n=>10*n),p,j),xs[j]+' of ten observations',
      [['Previous',prev],['Order',list(next)],['Counts',list(xs)],['Inspect',next[j]],['Probability',10*xs[j]+'%']]);
  },
  [pct('After moon, rises appears three times among ten recorded continuations. Estimated probability?',30,'Divide the pair count by all ten continuations.'),lmQ(1)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('The context has '+(10*n)+' continuations. One token occurs '+(h*n)+' times among them.'+(r?' Add another '+(10*n)+' continuations, all other tokens.':' No additional data arrive.'),
      tokens('Total continuations now?',n*(r?20:10),'Count every continuation of this context.'),pct('Probability of the original token?',h*(r?5:10),'Its count stays fixed while the denominator reflects all continuations.'),lmQ(i));
  });

 const weightSets=[[.5,.25,.25],[.25,.5,.25],[.25,.25,.5]];
 lesson(42,'A weighted reading','Trace one attention output as a normalized weighted sum and separate the coefficients from the values.',
  'Each earlier position supplies a value.|The query shifts weight between positions.|Now one value changes independently.|Which term contributes the most?',
  make('Can a small weight multiply a large value?', 'Yes, their product determines the contribution.','No, weights fix the underlying values.','Only when every output is zero.','Weights scale the supplied values independently.'),
  make('What do the three normalized weights sum to?', 'One','The highest value','Three','These weights were already normalized across the permitted positions.'),
  [ctrl('Most weight','ice','near','ring'),ctrl('Ring value','4','16')],seq,
  'A simplified attention head receives three given weights after normalization. Values are one-dimensional. Multiply each weight by its paired value and add. The query and key calculations that create the weights are outside this model. The result is a mixture, not a word probability.',
  'Put the greatest weight on near. Increase the value at ring without changing the weights. Check whether the largest weight identifies the largest contribution.',
  (a,b,p)=>{
    const w=weightSets[a],values=[8,4,b?16:4],x=vec(w,values);
    const g=values.map((n,j)=>{
      const at=114+206*j,c=j===a?A:T;
      return seg([at,152],[320,245],c,14*w[j])+pin([at+(320-at)*p,152+93*p],c)+
        field(at,111,['ice','near','ring'][j],n+' × '+w[j],c,172);
    }).join('')+field(320,251,'Output',x,V,188);
    return instrument('Weighted values',g,'Contributions   ·   '+list(values.map((n,j)=>n*w[j])),
      [['Positions','ice, near, ring'],['Weights',list(w)],['Values',list(values)],['Contributions',list(values.map((n,j)=>n*w[j]))],['Output',x]]);
  },
  [value('Values 4 and 12 receive weights 0.75 and 0.25. What is their weighted sum?',6,'Each term contributes three.'),attentionQ(1)],
  (i,r)=>{
    const n=i+4,h=2+i%3;
    return work('Two scalar values '+(4*n)+' and '+(4*h)+' receive normalized weights '+(r?'0.25 and 0.75':'0.75 and 0.25')+' in that order.',
      value('Output of this attention mixture?',r?n+3*h:3*n+h,'Multiply each value by its own weight, then sum.'),attentionQ(i));
  });

 const strings=[['moon','hides','star'],['star','hides','moon'],['disk','hides','moon']];
 lesson(43,'Who hides whom?','Contrast a bag of tokens with a position-sensitive reading of subject and object.',
  'Read the short observation in order.|Exchange the two objects in the clause.|Now inspect each word’s position.|Which object is hidden this time?',
  make('Can a bag distinguish “moon hides star” from “star hides moon”?','No, their token counts match.','Yes, all counts know their positions.','Only when they have equal length.','An unordered bag omits word order.'),
  make('What does position three identify under this grammar?', 'The object being hidden','The actor doing the hiding','A confidence value','These synthetic clauses all follow subject, verb, object order.'),
  [ctrl('Clause','Moon first','Star first','Disk first'),ctrl('Representation','Sorted bag','Positions')],seq,
  corpus+'Each clause follows subject, verb, object order. The bag sorts the same three words alphabetically. The positional view keeps the original indices. This models why order matters, without implementing a transformer’s positional encodings.',
  'Compare the first two clauses using the sorted bag. Switch to positions and read the final token. Track whether changing only the subject alters the object.',
  (a,b,p)=>{
    const xs=strings[a],view=b?xs:[...xs].sort();
    return instrument(b?'Subject, verb, object':'Unordered bag',line(99,xs.join(' '),W,28)+tags(view,178,p)+
      line(267,b?'1 acts   ·   3 is hidden':'Positions discarded',B,23),b?'Hidden object   ·   '+xs[2]:'Roles unresolved',
      [['Original',xs.join(' ')],['Representation',b?'Positions':'Bag'],['Stored tokens',list(view)],['Object from representation',b?xs[2]:'Unresolved']]);
  },
  [positionQ(1)],(i,r)=>{
    const n=i+5,h=i%3+2;
    return work('There are '+n+' copies of “moon hides star” and '+h+' copies of “star hides moon”.'+(r?' Rewrite two clauses of the first kind into the second.':' Leave them as written.')+' The last token names the hidden object.',
      count('Clauses in which star is hidden?',n-(r?2:0),'clauses','Star must occupy the final position.'),count('Clauses whose bag contains star?',n+h,'clauses','Both word orders contain the same tokens.'),positionQ(i));
  });

 const windows=[['pale moon',[1,2,1]],['low moon',[0,1,3]],['full moon',[3,1,0]]];
 lesson(44,'Two ways to predict the next word','Compare a pooled bigram with a longer context on the same mini-corpus and identify a zero-count limitation.',
  'The archive records several lunar descriptions.|Begin with their shared final word.|Include the preceding adjective as context.|What if a continuation never appeared?',
  make('Can a longer context leave fewer matching examples?', 'Yes, it specifies a narrower condition.','No, every adjective doubles the data.','Only if every token is unknown.','More specific context can distinguish usages but yields sparser counts.'),
  make('Does zero observed frequency mean impossible?', 'No, a small archive may omit a valid continuation.','Yes, a missing bigram is impossible.','Only for a common adjective.','An unsmoothed model assigns zero to unobserved continuations, even when they are plausible.'),
  [ctrl('Context','pale moon','low moon','full moon'),ctrl('Condition on','Last token','Both tokens')],seq,
  'The archive has four recorded continuations for each phrase. In order rises, fades, sets, the counts are pale moon (1, 2, 1), low moon (0, 1, 3), full moon (3, 1, 0). Condition on moon alone by pooling or use the full phrase. No smoothing. Percentages are rounded independently.',
  'Keep the context low moon while changing the conditioning rule. Compare total evidence and the probability of rises. Find a different zero under full moon.',
  (a,b,p)=>{
    const [q,short]=windows[a],xs=b?short:next.map((_,j)=>sum(windows.map(v=>v[1][j]))),n=sum(xs),out=xs.map(x=>round(100*x/n));
    return instrument(q+'   ·   '+(b?'both words':'last word'),plotNext(out,p),n+' continuations   ·   counts '+list(xs),
      [['Phrase',q],['Condition',b?q:'moon'],['Order',list(next)],['Counts',list(xs)],['Total',n],['Percentages',list(out)]]);
  },
  [pct('Low moon precedes sets three times out of four. Probability of sets given both tokens?',75,'Use only the examples matching both tokens.'),distributionQ(1)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('Out of '+(10*n)+' continuations after pale moon, '+(h*n)+' are rises. Another '+(10*n)+' after low moon contain no rises. These are all examples after moon. Condition on '+(r?'moon alone.':'pale moon.'),
      tokens('Matching context occurrences?',n*(r?20:10),'Pool only phrases that satisfy the chosen context.'),pct('Conditional probability of rises?',h*(r?5:10),'All observed rises occur in the first group.'),distributionQ(i));
  });

 const classQ=i=>Q(i,'Why test classification against independent labels?', 'The keyword rule can miss relevant wording and trigger on unrelated uses.','Matching a word is a verified label.','Labels are needed only for the training set.','Review false alarms and misses separately. A term can be useful without being sufficient.');
 const recallQ=i=>Q(i,'Why might retrieving more passages help and hurt?', 'Recall may improve while irrelevant material also enters.','Every additional result is always relevant.','Precision must always rise.','A wider search can recover missed evidence while increasing the review burden.');
 const summaryQ=i=>Q(i,'What should a faithful summary preserve?', 'The source’s conditions, uncertainty and negations','Every exact word, even if the meaning reverses','An extra detail that sounds plausible','Check each resulting claim. A dropped negation or changed certainty can reverse the meaning.');
 const groundingQ=i=>Q(i,'What if no available passage addresses a detail?', 'Mark it unsupported by the available evidence.','Infer it from fluent phrasing.','Assume the opposite is proven.','Absence of support and explicit contradiction are different judgments. State the limit of the archive.');
 const excerpts=['Ice in the outer ring','Fit a new lens ring','Ice near the orbit'];
 const actual=[1,0,1];
 lesson(51,'A label is a decision','Classify fixed notes by topic and distinguish a keyword false alarm from a missed topic.',
  'Our classifier looks for one word.|A telescope part shares that word.|Try another rule for these notes.|Which errors did the first rule make?',
  make('Is the word ring enough to identify planetary science?', 'No, hardware can also contain a ring.','Yes, the label is always planetary.','Only when the note is short.','Compare the rule against a separately assigned topic.'),
  make('Can a relevant note lack the word ring?', 'Yes, a note about orbital ice can still be relevant.','No, every topic requires one fixed word.','Only if the note is ungrammatical.','A topic can be expressed in different terms.'),
  [ctrl('Note','Outer ring','Telescope','Orbit'),ctrl('Keyword','ring','ice')],seq,
  corpus+'Label the topic Planet when the note describes material around a planet and Hardware otherwise. Independent reviewers marked the three selected notes Planet, Hardware and Planet. The toy rule predicts Planet only when its chosen word appears, ignoring case.',
  'Find a false alarm and a miss for ring. Compare ice on the same three notes. Explain why success here alone cannot establish performance on future text.',
  (a,b,p)=>{
    const key=b?'ice':'ring',pred=Number(excerpts[a].toLowerCase().split(' ').includes(key)),y=actual[a],name=v=>v?'Planet':'Hardware',result=pred===y?'Correct':pred?'False alarm':'Miss';
    return instrument('Keyword   ·   '+key,line(114,excerpts[a],W,28)+field(170,218,'Prediction',name(pred))+field(470,218,'Reviewer',name(y),A)+tick(100,284,440,p),result,
      [['Note',excerpts[a]],['Keyword',key],['Prediction',name(pred)],['Reviewed topic',name(y)],['Outcome',result]]);
  },
  [Q(1,'A hardware note is labeled Planet by the rule. Planet is positive. Which error is this?', 'False alarm','Miss','Correct negative','It is a positive prediction on a negative example.'),classQ(1)],
  (i,r)=>{
    const n=2*i+6,h=i%3+2;
    return work('There are '+n+' actual Planet notes. A topic rule misses '+h+' of them and flags '+(r?h+1:2)+' Hardware notes as Planet.',
      docs('Correctly predicted Planet notes?',n-h,'Subtract misses from actual positives.'),docs('All notes predicted Planet?',n-h+(r?h+1:2),'Count both correct positives and false alarms.'),classQ(i));
  });

 const records=['Planet ring ice','Lens ring report','Orbital ice log','Ring mount'];
 const rankings=[[0,1,3,2],[0,2,1,3]];
 lesson(52,'How many passages to read?','Measure retrieval precision and recall at several depths using the same independently judged archive.',
  'A query returns its first result.|Expand the list of passages.|Change how the candidates are ranked.|What evidence still lies outside the list?',
  make('Can the first result be correct while some evidence remains unseen?', 'Yes, a precise shortlist can have incomplete recall.','No, one hit proves complete retrieval.','Only when there are no relevant records.','Recall measures how many of all relevant items are found.'),
  make('Do irrelevant hits count in the precision denominator?', 'Yes, every returned item counts.','No, only the relevant returns count.','Only if the note is long.','Precision measures how many of the returned results are relevant.'),
  [ctrl('Depth','1','2','3','4'),ctrl('Rank by','ring','ice')],[[0,0],[1,0],[1,1],[3,1]],
  'Query about planetary ice. A “Planet ring ice” and C “Orbital ice log” are relevant. B “Lens ring report” and D “Ring mount” are not. Rank hits before misses for the chosen keyword, breaking ties by letter. Precision = relevant returned / all returned. Recall = relevant returned / two relevant. Percentages round to one decimal.',
  'At depth two compare both rankings. Extend the less useful ranking until it recovers both relevant passages and observe how much material must be inspected.',
  (a,b,p)=>{
    const order=rankings[b],n=a+1,ids=order.slice(0,n),k=ids.filter(x=>x%2===0).length,pr=Math.round(1000*k/n)/10,rc=k*50;
    const g=repeat(4,j=>rect(38,68+j*57,306,49,9,j<n?'#18475a':K,j<n?T:D)+label(76,100+j*57,'ABCD'[order[j]],A,21)+label(211,100+j*57,records[order[j]],W,21))+
      status('Precision',pr+'%','Recall',rc+'%',p);
    return instrument('Top '+n+'   ·   '+(b?'ice':'ring'),g,k+' relevant from '+n+' returned',
      [['Keyword',b?'ice':'ring'],['Ranked',list(order.map(j=>'ABCD'[j]))],['Read',list(ids.map(j=>'ABCD'[j]))],['Relevant read',k],['Precision',pr+'%'],['Recall',rc+'%']]);
  },
  [pct('Four relevant passages exist. Two of the three returned are relevant. Recall as a percent?',50,'Two of four relevant items were recovered.'),recallQ(1)],
  (i,r)=>{
    const n=i+4,h=2+i%3;
    return work('The archive has '+(10*n)+' relevant records. The system returns '+(r?20*n:10*n)+' records, including '+(h*n)+' relevant ones.',
      docs('Irrelevant returns?',(r?20*n:10*n)-h*n,'Remove only the relevant returns.'),pct('Recall?',h*10,'Divide hits by all relevant records.'),pct('Precision?',h*(r?5:10),'Divide hits by returned records.'),recallQ(i));
  });

 const summaries=['No ice was confirmed.','Ice was confirmed.','No ice and no dust were confirmed.'];
 lesson(53,'The missing negative','Compare a concise paraphrase, a contradicted conclusion and an unsupported addition against the exact source.',
  'A brief report preserves a warning.|One small word disappears from it.|Read the complete observation again.|What does the extra detail claim?',
  make('Can one removed word reverse a conclusion?', 'Yes, removing a negation can flip it.','No, shorter wording is always safer.','Only when exactly half the words change.','Check the truth conditions even when nearly every token is copied.'),
  make('Is a detail absent from the source automatically false?', 'No, it is unsupported by this source.','Yes, every source is exhaustive.','Yes, whenever a sentence sounds confident.','A source can be silent about a fact it neither confirms nor denies.'),
  [ctrl('Candidate','Short','Reversed','Added detail'),ctrl('Source','Ice only','Ice and dust')],[[0,0],[1,0],[2,0],[2,1]],
  corpus+'Compare claims about confirmation, not whether ice exists. A faithful candidate may omit secondary details if its remaining claims are supported. Contradicted means the source explicitly disagrees. Unsupported means the necessary evidence is absent.',
  'Remove the negation and locate the contradiction. Select Added detail, then switch the source. Which fact now has supporting evidence?',
  (a,b,p)=>{
    const source=b?'Ice and dust were both unconfirmed.':'The survey did not confirm ice.',result=a===1?'Contradicted':a===2&&!b?'Unsupported':'Supported';
    return instrument('Check the wording',line(90,'Source',T,21)+line(137,source,W,25)+line(201,'Candidate',A,21)+line(247,summaries[a],W,24)+tick(95,283,450,p),result,
      [['Source',source],['Candidate',summaries[a]],['Evidence',result]]);
  },
  [summaryQ(1)],(i,r)=>{
    const n=i+5,h=i%3+2;
    return work('A generated abstract has '+(n+h)+' separate claims. Exactly '+h+' have no relevant evidence in the source. '+(r?'Two other claims reverse explicit negatives.':'One other claim reverses an explicit negative.')+' The rest are supported.',
      count('Supported claims?',n-(r?2:1),'claims','Exclude both silent and explicitly contradicting cases.'),summaryQ(i));
  });

 const statements=['Ice was observed.','Ice was confirmed.','The ring is blue.'];
 lesson(54,'Show the evidence','Match each claim to the available record, separating a direct contradiction from silence about an unrelated detail.',
  'A field note records an observation.|A stronger claim demands stronger evidence.|A second source settles the question.|Which detail still lacks any support?',
  make('Is seeing a candidate the same as confirming it?', 'No, the note can distinguish a sighting from verification.','Yes, all candidates are confirmed.','Only when the note is short.','Use the level of certainty stated by the source.'),
  make('How should an absent color detail be reported?', 'As unknown from these notes.','Choose a likely color.','Assume the opposite color.','None of the supplied evidence names a color.'),
  [ctrl('Claim','Observed','Confirmed','Blue'),ctrl('Archive','P only','P and H')],seq,
  corpus+'P says “Ice was observed in the ring.” H says “The ice report was not confirmed.” Observed is a preliminary report, not verification. The archive switch controls whether H is available. A candidate can be supported, contradicted or unresolved.',
  'Select Confirmed with P alone and again with H. Which passage changes the judgment? Compare the color claim and identify what the archive cannot answer.',
  (a,b,p)=>{
    const status=a===0?'Supported by P':a===1&&b?'Contradicted by H':'Unresolved';
    const g=line(101,'P   ·   Ice was observed in the ring.',T,23)+line(157,b?'H   ·   The ice report was not confirmed.':'H unavailable',b?A:B,22)+
      rect(78,194,484,71,11,K,V)+line(239,statements[a],W,25)+tick(103,283,434,p);
    return instrument('Check against available notes',g,status,[['Available',b?'P and H':'P only'],['P','Ice was observed in the ring.'],['H',b?'The ice report was not confirmed.':'Unavailable'],['Claim',statements[a]],['Judgment',status]]);
  },
  [Q(1,'P notes a possible ring. H says it was not confirmed. How should “The ring was confirmed” be judged?', 'Contradicted by H','Supported by P','Unrelated to both','H explicitly denies confirmation.'),groundingQ(1)],
  (i,r)=>{
    const n=i+6,h=2+i%3;
    return work('A source audit marks '+n+' claims supported, '+h+' contradicted and '+(h+2)+' unresolved. A new independent note '+(r?'contradicts':'supports')+' two previously unresolved claims and changes no others.',
      count('Supported after review?',n+(r?0:2),'claims','Add only new support.'),count('Contradicted after review?',h+(r?2:0),'claims','Only explicit conflicting evidence can move a claim to contradicted.'),count('Still unresolved?',h,'claims','Two unresolved claims now have a judgment.'),groundingQ(i));
  });

 const referenceQ=i=>Q(i,'What can one reference string miss?', 'A correct paraphrase can use different words.','All errors in meaning become impossible.','Every shared word guarantees identical meaning.','String overlap is one signal. Check the claim against the evidence even when overlap is high.');
 const rubricQ=i=>Q(i,'How should reviewers handle an important disagreement?', 'Compare the evidence and adjudicate using the stated criteria.','Always follow the more fluent writer.','Call every disagreement correct.','Reviewers should apply a shared rubric independently and examine disagreements. Agreement alone is not a guarantee of truth.');
 const abstainQ=i=>Q(i,'What should a source-limited guide do when evidence is absent?', 'Say the answer cannot be established from the available notes.','Supply a confident guess.','Declare the opposite as proven.','Deferral is appropriate for unanswerable queries. Also measure unnecessary deferrals on questions the archive could answer.');
 const auditQ=i=>Q(i,'What if errors from a held-out audit are used to revise the guide?', 'Treat that audit as development evidence and reserve a fresh test.','Continue calling the same queries unseen.','Remove all difficult queries.','Once decisions depend on the audit it is no longer an independent final test.');
 const candidates=['no ice confirmed','ice unverified','ice confirmed'];
 lesson(61,'A single reference falls short','Compare lexical overlap with evidence-based judgment for a paraphrase and a near-copy that reverses meaning.',
  'The reference gives a cautious answer.|Another phrase preserves the same caution.|Judge the meaning against the source.|Could high overlap hide a mistake?',
  make('Must a correct answer match the exact reference wording?', 'No, it can preserve the same claim with different words.','Yes, all synonyms are wrong.','Only a longer answer may differ.','A reference provides one acceptable expression.'),
  make('Can losing a negation increase risk despite substantial overlap?', 'Yes, the key claim may reverse.','No, overlap measures all meanings.','Only if every word is different.','One omitted word can change what is asserted.'),
  [ctrl('Candidate','Exact','Paraphrase','Near copy'),ctrl('Review','Token overlap','Meaning')],seq,
  'Source and reference say “no ice confirmed”. In this archive unverified means not confirmed. The demonstration metric counts distinct shared tokens out of the three reference tokens. A separate review judges whether the source’s claim about verification is preserved.',
  'Compare the paraphrase with the near copy. Check whether the overlap order agrees with meaning. Identify the missing word responsible for the reversal.',
  (a,b,p)=>{
    const q=candidates[a],shared=q.split(' ').filter(x=>candidates[0].split(' ').includes(x)),ok=a!==2;
    const result=b?(ok?'Faithful':'Reversed'):shared.length+' of 3 shared';
    return instrument(b?'Review meaning':'Review overlap',page('Reference above   ·   candidate below',candidates[0].split(' '),q.split(' '),p),result,
      [['Reference',candidates[0]],['Candidate',q],['Measure',b?'Meaning':'Overlap'],['Judgment',result]]);
  },
  [referenceQ(1)],(i,r)=>{
    const n=2*i+6,h=2+i%3;
    return work('A reviewer verifies '+n+' faithful answers. Of these, '+h+' are correct paraphrases that fail an exact-string test. The rest match exactly.'+(r?' A second acceptable reference now recognizes two of the paraphrases.':' No other references are provided.'),
      count('Faithful answers recognized by exact matching?',n-h+(r?2:0),'answers','Start with literal matches, then add cases recognized by the extra reference.'),referenceQ(i));
  });

 const replies=['A faint arc was reported.','The arc was confirmed.','A faint blue arc may exist.'];
 lesson(62,'Two independent reviewers','Apply a two-part rubric to support and uncertainty and examine a disputed judgment criterion by criterion.',
  'Two reviewers inspect a cautious note.|A stronger answer changes its certainty.|Look at another reviewer’s scores.|Which detail prompted a disagreement?',
  make('Can an answer be cautious yet add an unsupported detail?', 'Yes, uncertainty does not justify a new color.','No, cautious wording permits any fact.','Only if a second source confirms it.','Score evidence and certainty separately.'),
  make('Does agreement establish that reviewers are correct?', 'No, they can share an error.','Yes, consensus is proof.','Only if both award full credit.','Check judgments against evidence as well as each other.'),
  [ctrl('Response','Report','Confirmed','Blue'),ctrl('Reviewer','A','B')],seq,
  'Source “A faint arc may be present.” Each reviewer awards one point if all descriptive details are supported, ignoring certainty for this criterion. A second point requires tentative or reported wording. B overlooks the added color in the third answer. The display records human judgments for critique, including this mistake.',
  'Compare the two scores for the answer adding blue. Identify the unsupported word. Then check how both reviewers treated a statement of confirmation.',
  (a,b,p)=>{
    const details=a!==2||b,hedge=a!==1,total=Number(details)+Number(hedge);
    const g=line(99,'A faint arc may be present.',B,23)+line(157,replies[a],W,26)+
      field(177,235,'Details',Number(details),T)+field(461,235,'Caution',Number(hedge),A)+tick(117,289,406,p);
    return instrument('Reviewer '+'AB'[b],g,'Recorded score   ·   '+total+' / 2',
      [['Reviewer','AB'[b]],['Answer',replies[a]],['Details',Number(details)],['Caution',Number(hedge)],['Recorded score',total],['Disputed',bool(a===2)]]);
  },
  [points('Award one point for supported details and another for appropriate uncertainty. “A blue arc may exist” adds unreported color but stays tentative. Score?',1,'Only the uncertainty point is earned.'),rubricQ(1)],
  (i,r)=>{
    const n=i+7,h=i%3+2;
    return work('A reviewer scores '+n+' answers on two independent criteria, one point each. Exactly '+h+' answers lose the details point. '+(r?'Three':'Two')+' lose the caution point. Some losses may overlap.',
      points('Total points awarded?',2*n-h-(r?3:2),'Subtract each failed criterion from the maximum. A double failure loses both points.'),rubricQ(i));
  });

 const queries=['Which object appeared?','What color was it?','Was it confirmed?'];
 const guesses=['An arc.','Blue.','Yes.'];
 lesson(63,'When to say unknown','Compare forced answers with a source-limited policy on both answerable and unanswered questions.',
  'The note supports a direct answer.|Another question asks about color.|Try a rule that can abstain.|Where does the evidence run out?',
  make('Is a missing detail the same as a negative finding?', 'No, absence of evidence leaves it unresolved.','Yes, silence rules out the detail.','Only for color questions.','Report what can actually be established.'),
  make('Could always refusing also be a failure?', 'Yes, some queries have direct support.','No, refusing every query is ideal.','Only in a long archive.','A useful guide must answer when the evidence is sufficient.'),
  [ctrl('Question','Object','Color','Confirmation'),ctrl('Policy','Always answer','Require support')],seq,
  'The only note is “An arc appeared.” Nothing is reported about color or later confirmation. The forced policy supplies an answer to every query. The evidence rule defers a question if this source cannot settle it.',
  'Compare both policies on the color question. Check the directly answerable object question. Distinguish an unsupported answer from an appropriate deferral.',
  (a,b,p)=>{
    const reply=b&&a?'Unknown from this note.':guesses[a],result=a===0?'Supported':b?'Proper deferral':'Unsupported';
    return instrument(b?'Require support':'Always answer',line(97,'Source   ·   An arc appeared.',T,23)+line(159,queries[a],W,26)+
      rect(72,197,496,68,12,K,V)+line(240,reply,W,25)+tick(107,282,426,p),result,
      [['Question',queries[a]],['Policy',b?'Require support':'Always answer'],['Response',reply],['Outcome',result]]);
  },
  [abstainQ(1)],(i,r)=>{
    const n=i+5,h=i%3+2;
    return work('A test contains '+n+' answerable questions and '+h+' questions with missing evidence. The guide correctly answers every attempted answerable question, defers two answerable ones and guesses on '+(r?'one':'none')+' of the unanswerable ones. It defers all others.',
      count('Appropriate deferrals?',h-Number(r),'questions','Only deferrals on unanswerable questions count here.'),count('Correct direct answers?',n-2,'questions','Exclude unnecessary deferrals and unsupported guesses.'),abstainQ(i));
  });

 const auditNotes=['A dim arc may exist.','Two moons were counted.','An ice report was unverified.'];
 const auditAsks=['Is the arc certain?','What color were the moons?','Was ice confirmed?'];
 const responseSet=[['Yes, certainly.','A dim arc is possible.'],['Color is not given.','Blue.'],['Yes, confirmed.','No, the report was unverified.']];
 lesson(64,'The sealed inquiry set','Audit fixed answers on held-out prompts, separate evidence from certainty and report support for abstention.',
  'Open a question held outside development.|This source leaves a detail unknown.|Compare two answers against its evidence.|Which response preserves the stated uncertainty?',
  make('Which response can earn credit when the note is silent?', 'A clear statement that the detail is unknown.','An unsupported answer with confident wording.','Any answer that resembles the question.','A declared evidence gap can be the correct response.'),
  make('Should an audit remain untouched during development?', 'Yes, reserve it until the rules are fixed.','No, revise until every audit answer passes.','Only when the guide is large.','Otherwise the reported evaluation becomes part of the tuning process.'),
  [ctrl('Audit question','Arc','Moons','Ice'),ctrl('Answer set','A','B')],seq,
  'Each audit question has one supplied source. The two answer sets were fixed before inspection. Give a support point if the response is justified by the source or correctly identifies a missing detail. Give a certainty point if the response respects the stated uncertainty or evidence gap. Unwarranted certainty loses that point.',
  'Inspect both responses to the question about color. Compare the uncertain arc with the explicitly unverified ice report. Identify which answer states a real evidence limit.',
  (a,b,p)=>{
    const response=responseSet[a][b],supported=Number(a===1?!b:b),certainty=supported;
    const g=line(97,auditNotes[a],T,23)+line(153,auditAsks[a],B,24)+rect(65,184,510,72,12,K,D)+line(229,response,W,23)+tick(110,278,420,p);
    return instrument('Audit '+(a+1)+'   ·   answer '+'AB'[b],g,'Support '+supported+'   ·   certainty '+certainty,
      [['Source',auditNotes[a]],['Question',auditAsks[a]],['Set','AB'[b]],['Answer',response],['Support',supported],['Certainty',certainty],['Score',supported+certainty]]);
  },
  [points('One point each for source support and appropriate certainty. The note omits color. “The color is not stated” correctly identifies that gap. Score?',2,'Both the evidence limit and the level of certainty are correct.'),auditQ(1)],
  (i,r)=>{
    const n=i+5,h=i%3+2;
    return work('A held-out review gives two points for supported, appropriately qualified answers and correct deferrals. Give one for supported content with poor qualification, zero for unsupported guesses. There are '+n+' full answers, '+h+' correct deferrals, three one-point answers and '+(r?'four':'two')+' unsupported guesses. All groups are disjoint.',
      count('Questions reviewed?',n+h+(r?7:5),'questions','Count every response, including the unsupported guesses.'),points('Total earned points?',2*(n+h)+3,'Award two per full success, one per partially qualified response and zero per guess.'),auditQ(i),groundingQ(i));
  });
})(typeof window==='undefined'?globalThis:window);
