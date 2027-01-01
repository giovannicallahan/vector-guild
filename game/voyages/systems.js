/* Computing and transport voyages. Each stage works independently in Daily review.
   Visuals and demonstrations carry the stated givens only. */
(function (w) {
  'use strict';
  const routes = w.MCVoyages ||= {};
  const pick = (int,options) => options[int(0,options.length-1)];
  const seq = (n,fn) => Array.from({length:n},(_,i)=>fn(i));
  const fmt = n => typeof n === 'number' ? String(n).replace('-', '−') : n;
  const ask = (prompt,label,answer,work,visual) => ({
    prompt,label,answer,solution:work+' = '+fmt(answer)+'.',...visual
  });
  function lesson(title,tip,example,draw,givens='') {
    const readings = text => (text.match(/−?\d+(?:\.\d+)?/g)||[]).map(x=>Number(x.replace('−','-')));
    const figures = readings(example);
    return {title,tip,example,givens,
      draw(int,stage) { return {...draw(int,stage),stage}; },
      // If the practice problem happens to match Mira's worked numbers,
      // model the same concept on a different draw. No change to the save seed.
      exampleFor(task) {
        if (!task.stage && !figures.includes(task.answer)) return example;
        for (let r=0;r<24;r++) {
          const stage=((task.stage||0)+Math.floor(r/8))%3;
          const alt=draw(w.Gen.rng(43,title,r).int,stage);
          if (task.answer!==alt.answer && task.prompt!==alt.prompt) {
            const text=alt.prompt+' '+alt.solution;
            if (!readings(text).includes(task.answer)) return text;
          }
        }
        return example;
      }
    };
  }

  /* Flat figures share a 324 by 132 drawing surface. The positive y axis points up. */
  const sheet = (say,...items) => ({pic:{type:'draw',x:[0,324],y:[0,132],items:items.flat(Infinity),say}});
  const tone = (s,color='ink') => String(s).includes('?')?'lime':color;
  const txt = (x,y,label,color='ink') => ({text:[x,y],label,color:tone(label,color),size:14});
  const line = (a,b,x,y,color='muted',width=2,dash=false) => ({seg:[a,b,x,y],color,width,dash});
  const arrow = (a,b,x,y,color='amber',width=2.5) => ({...line(a,b,x,y,color,width),arrow:true});
  const span = (a,b,x,y,color='cyan') => ({...line(a,b,x,y,color,1.6),arrow:'both'});
  const poly = (points,color,fill=.24,width=2) => ({poly:points,color,fill,width});
  const rect = (x,y,width,height,color='cyan',fill=.22) => poly([[x,y],[x+width,y],[x+width,y+height],[x,y+height]],color,fill);
  const disc = (x,y,r,color='cyan',fill=.25) => ({circle:[x,y,r],color,fill});
  const {ceil,floor,min,max,abs,cos,sin}=Math, TAU=2*Math.PI;
  /* Models use the voyage canvas. Every draw keeps a stable build reference
     and only the visible givens in its arguments. */
  const parts = {};
  function build(s) { parts[this.part](s,...this.args); }
  const model = (part,title,say,args,pitch=.38,yaw=-1.25,radius=4.2) => ({
    model:{part,title,say,args,view:{yaw,pitch,radius,center:[0,0,0]},build}
  });
  const note = (s,p,text,color='text') => {
    if(text)s.label(p,text,{color:s.colors[tone(text,color)],dx:0,dy:0,priority:2});
  };
  const edge = (s,a,b,color='ivory',width=2,extra) => s.line(a,b,{color:s.colors[color],width,...extra});
  const push = (s,a,b,color='amber',width=3) => s.arrow(a,b,{color:s.colors[color],width,head:10});
  const slab = (s,a,b,color='cyan',alpha=1) => s.box(a,b,{color:s.colors[color],alpha});
  const face = (s,points,color,alpha=1) => s.polygon(points,{color:s.colors[color],alpha});
  const path = (s,at,color,width=2,n=48,extra) => {
    for(let i=0;i<n;i++)edge(s,at(i/n),at((i+1)/n),color,width,{segments:1,...extra});
  };


  const table=(say,head,...rows)=>({pic:{type:'table',say,head,
    rows:rows.map(row=>row.map(value=>String(value).includes('?')?{s:value,color:'lime',fill:'lime'}:String(value)))
  }});
  const flow=(say,...groups)=>sheet(say,groups.map(([name,value],i)=>{
    const step=316/groups.length,x=4+step*(i+.5),color=tone(value,['cyan','amber','violet','cyan'][i]);
    return [i?arrow(x-step/2-10,57,x-step/2+10,57,'muted'):[],rect(x-step/2+13,34,step-26,46,color,.24),
      txt(x,57,value),txt(x,102,name,color)];
  }));
  const strip=(say,a,b,left,right,total)=>sheet(say,
    rect(18,51,288*a/(a+b),27,'cyan',.4),rect(18+288*a/(a+b),51,288*b/(a+b),27,'amber',.38),
    line(18+144*a/(a+b),78,83,99,'cyan',1.6),line(306-144*b/(a+b),78,241,99,'amber',1.6),
    txt(83,114,left,'cyan'),txt(241,114,right,'amber'),span(18,35,306,35,'muted'),txt(162,15,total));
  const storeStrip=(used,total,a,b,c)=>strip('The last block holds data on one side and unused space on the other.',
    used,total-used,a,b,c);

  /* Computing · the observatory’s library of logs */
  parts.records=(s,field,value,rows)=>{
    for(let i=0;i<5;i++){
      const z=i*.39-1;
      slab(s,[-2.6,-1,z],[-1.34,1,z+.27],'amber');
      slab(s,[-1.23,-1,z],[2.6,1,z+.27],'teal');
    }
    note(s,[-2.61,0,1.12],field,'amber');note(s,[.9,0,1.21],value,'cyan');note(s,[0,-1.1,-1.34],rows);
  };
  parts.blocks=(s,file,size,second)=>{
    // A magnified detail at a typical file boundary, not a count of blocks.
    for(let i=0;i<3;i++)slab(s,[-3.19+2.2*i,-1,-.66],[-1.15+2.2*i,1,.66],'slate',.7);
    for(let i=0;i<2;i++){
      const x=-3.19+i*2.2;
      slab(s,[x,-1,.67],[x+(i?1.07:2.04),1,.77],'cyan');
    }
    edge(s,[.08,-1,.87],[.08,1,.87],'amber',3);
    note(s,[-2.47,0,1.42],file,'cyan');note(s,[-1.45,-1.2,-1.15],size);note(s,[1.52,0,1.38],second,'amber');
  };
  const log=(base,updates,each,n)=>sheet('Each update adds changes to a single original copy.',
    rect(20,49,102,33,'cyan',.38),seq(n,i=>rect(132+172*i/n,49,172/n-4,33,'amber',.38)),
    txt(71,66,'original'),txt(213,66,'updates'),txt(71,108,base,'cyan'),txt(210,108,updates,'amber'),txt(163,22,each));
  routes.storage={
    name:'Storage',
    brief:'The observatory archive is almost full. Find out which files are using space and where the spare bytes went.',
    goal:'Plan a log archive with room for the next round of observations.',
    lessons:[
      lesson('Read the capacity label',
        'A decimal kilobyte is 1000 bytes. Multiply kilobytes by 1000 to get bytes. Divide by 1000 to go back. Use the same unit before adding or subtracting.',
        'A 2.5 kB log uses 2500 bytes. Adding a note of 250 bytes brings the total to 2750 bytes.',
        (int,j)=>{
          const n=int(14,98),m=10*int(6,84),k=n/10;
          if(!j)return ask(`A log file holds ${k} decimal kilobytes. How many bytes does it contain?`,
            'Bytes',n*100,`Convert from large units to small ones. ${k} × 1000`,
            flow('Each decimal kilobyte expands to a thousand bytes.',['Log',k+' kB'],['Per kB','1000 B'],['Bytes','? B']));
          if(j===1)return ask(`A star chart occupies ${100*n} bytes. What is its size in decimal kilobytes?`,
            'Size (kB)',k,`Group the bytes into thousands. ${100*n} ÷ 1000`,
            flow('Measure the same file in a larger unit.',['Chart',n*100+' B'],['Per kB','1000 B'],['Size','? kB']));
          return ask(`A reader has ${k} kB free. A new entry uses ${m} bytes. How many decimal kilobytes remain free?`,
            'Free (kB)',(n*100-m)/1000,`Begin with ${n*100} bytes, subtract and change back. (${n*100} − ${m}) ÷ 1000`,
            strip('Separate the bytes used by the entry from the space left.',m,100*n-m,m+' B used','? kB left',k+' kB free at first'));
        },'Use decimal units. 1 kB = 1000 bytes (B).'),
      lesson('Assemble a record',
        'Each observation has a time stamp and a sensor reading. Their sizes add to the record size. A file header appears once before the records.',
        'A 4 byte time stamp and a 6 byte value take 10 bytes per record. A 12 byte header and 5 records use 12 + 5 × 10 = 62 bytes.',
        (int,j)=>{
          const a=int(2,10),b=int(4,18),n=int(6,40),h=int(8,45),size=a+b;
          const view=rows=>model('records','Detail of an observation file','Each record pairs a gold time stamp with blue data.',[a+' B time',b+' B value',rows]);
          if(!j)return ask(`One observation stores ${a} bytes of time and ${b} bytes of data. How many bytes make one record?`,
            'Record (B)',size,`Combine both fields. ${a} + ${b}`,view('? B per record'));
          if(j===1)return ask(`An observation uses ${a} bytes for time and ${b} for data. How many bytes do ${n} observations use together?`,
            'Data (B)',size*n,`Each record takes ${size} bytes. ${n} × ${size}`,view(n+' records'));
          return ask(`A file contains ${size*n+h} bytes including a ${h} byte header. Each record uses ${a} bytes for time and ${b} for data. How many records are there?`,
            'Records',n,`Subtract the header and divide by one record’s size. (${size*n+h} − ${h}) ÷ (${a} + ${b})`,view('? records'));
        },'No padding or other fields. B means bytes.'),
      lesson('Assign whole blocks',
        'Each file starts in a fresh block. Divide by the block size and round up to cover every byte. If a file fits exactly, no extra block is needed.',
        'With 8 bytes per block, 16 bytes take two blocks and 17 bytes take three. Separate files cannot share the spare space.',
        (int,j)=>{
          const size=pick(int,[8,16,32,64]),a=int(3,19),b=int(2,11),spare=int(1,size-1),bytes=a*size+spare;
          const detail=(file,more)=>model('blocks','A file boundary','A new file begins on a fresh storage block.',[file+' B',size+' B/block',more],.57);
          if(!j)return ask(`A file has ${bytes} bytes. Each block holds ${size} bytes. How many blocks must be reserved?`,
            'Blocks',a+1,`There are ${a} full blocks and ${spare} byte${spare===1?'':'s'} left. Reserve ${a} + 1`,detail(bytes,'? blocks'));
          if(j===1)return ask(`A log fills ${a} whole blocks of ${size} bytes plus another ${spare} byte${spare===1?'':'s'}. What is the log size before rounding?`,
            'File size (B)',bytes,`Count only data bytes. ${a} × ${size} + ${spare}`,detail('?','+'+spare+' B'));
          const other=(b+1)*size-spare;
          return ask(`Two separate files contain ${bytes} and ${other} bytes. Each block holds ${size} bytes and belongs to one file. How many blocks do both files need?`,
            'Total blocks',a+b+2,`Round up each file separately. The files need ${a+1} and ${b+1} blocks. ${a+1} + ${b+1}`,detail(bytes,other+' B next'));
        }),
      lesson('Find the unused bytes',
        'Rounded storage reserves whole blocks, even when a file ends partway through the last one. Subtract file size from reserved capacity to measure unused space.',
        'A 37 byte file occupies three blocks of 16 bytes. Their 48 byte capacity leaves 48 − 37 = 11 bytes unused.',
        (int,j)=>{
          const size=pick(int,[16,32,64]),used=int(2,size-2),count=int(3,11),n=int(2,14),file=(count-1)*size+used;
          const space=(part,free)=>storeStrip(used,size,part,free,size+' B per block');
          if(!j)return ask(`A file ends after using ${used} bytes of its last ${size} byte block. How many bytes are unused?`,
            'Unused (B)',size-used,`Remove the occupied part. ${size} − ${used}`,space(used+' B used','? B free'));
          if(j===1)return ask(`A file of ${file} bytes occupies ${count} blocks of ${size} bytes. How many bytes are reserved but unused?`,
            'Unused (B)',size-used,`All blocks together reserve ${count*size} bytes. ${count*size} − ${file}`,space('last data','? B free'));
          return ask(`Each of ${n} files uses ${used} bytes of its last ${size} byte block. How many unused bytes are there across those last blocks?`,
            'Unused (B)',n*(size-used),`Each file leaves ${size-used} bytes. Multiply by file count. ${n} × ${size-used}`,space(used+' B used','? B per file'));
        }),
      lesson('Fit a collection',
        'Set aside the fixed space for the catalog. Divide the remainder by book size and keep the whole number of complete books. A partial space cannot hold another book.',
        'A 90 MB drive reserves 12 MB. Books take 10 MB each. The 78 MB left holds 7 books, with 8 MB free.',
        (int,j)=>{
          const n=int(5,34),size=int(9,24),reserve=int(5,36),extra=int(1,size-1),free=n*size+extra,total=free+reserve;
          if(!j)return ask(`There are ${free} MB free and each book needs ${size} MB. How many full books fit?`,
            'Books',n,`Divide ${free} by ${size} and discard the ${extra} MB remainder. Complete books`,
            flow('Count complete books only.',['Space',free+' MB'],['Each',size+' MB'],['Books','?']));
          if(j===1)return ask(`A library has ${total} MB in all. Reserve ${reserve} MB for its catalog. How many ${size} MB books fit?`,
            'Books',n,`The books can use ${free} MB. Dividing by ${size} leaves ${extra} MB. Complete books`,
            strip('Reserve space for the catalog before counting books.',reserve,free,reserve+' MB catalog','? books',total+' MB total'));
          return ask(`After reserving ${reserve} MB of a ${total} MB drive, fill it with as many ${size} MB books as possible. How many megabytes stay free?`,
            'Free (MB)',extra,`The ${free} MB remaining holds ${n} books. Subtract their space. ${free} − ${n} × ${size}`,
            strip('Unused space remains after the last complete book.',reserve,free,reserve+' MB catalog','books + space',total+' MB total'));
        },'MB means megabytes. Assume exact file sizes and no other overhead.'),
      lesson('Save only the changes',
        'The first snapshot is a full copy. Each later snapshot stores just the new changes. A sequence of snapshots has one fewer update than snapshots.',
        'A 60 MB original and four 5 MB updates take 60 + 4 × 5 = 80 MB for five snapshots.',
        (int,j)=>{
          const base=10*int(5,25),u=int(2,19),n=int(3,16),total=base+n*u;
          const view=(count,each)=>log(base+' MB',count,each,n);
          if(!j)return ask(`Start with a ${base} MB original. Add ${n} updates of ${u} MB each. Find the total space used.`,
            'Total (MB)',total,`Keep the original once and add all changes. ${base} + ${n} × ${u}`,view(n+' updates',u+' MB per update'));
          if(j===1)return ask(`A log uses ${total} MB. Its original snapshot is ${base} MB and it has ${n} equal updates. How large is one update?`,
            'Update (MB)',u,`Remove the original and divide the rest. (${total} − ${base}) ÷ ${n}`,view(n+' updates','? MB each'));
          return ask(`Keep ${n+1} snapshots. Full copies would use ${base} MB each. Instead keep one full copy and ${u} MB of changes per later snapshot. How much space is saved?`,
            'Saved (MB)',n*(base-u),`Each of the ${n} updates saves ${base-u} MB over a full copy. ${n} × ${base-u}`,view(n+1+' snapshots',u+' MB per update'));
        })
    ]
  };

  /* Compression · fictional log formats with all sizes explicitly specified */
  parts.archive=(s,before,after,ratio)=>{
    for(let i=0;i<6;i++){
      const h=-1.28+i*.44;
      slab(s,[-3,-.92,h],[-1.24,.92,h+.28],i%2?'teal':'blue');
    }
    push(s,[-.88,0,0],[.82,0,0],'amber',3);
    slab(s,[1.13,-.92,-.99],[3,.92,-.1],'amber');
    for(let i=0;i<5;i++)edge(s,[1.9,-.97,-.88+i*.16],[2.21,-.97,-.88+i*.16],'slate',2);
    note(s,[-2.6,0,1.69],before+' kB','cyan');note(s,[1.61,0,.46],after+' kB','amber');
    note(s,[0,-1.22,-1.46],ratio);
  };
  const dictionary=(word,key,times)=>sheet('Each short reference points to one shared dictionary entry.',
    rect(53,86,218,26,'cyan',.3),txt(162,99,word),
    seq(3,i=>[rect(16+102*i,32,87,24,'amber',.33),txt(59+102*i,44,key),
      arrow(59+102*i,57,121+41*i,83,'amber',1.5)]),txt(162,10,times));
  const changes=(start,a,b,end)=>sheet('Travel left to right and add each signed change.',
    line(35,72,289,72,'muted',2),[35,162,289].map(x=>disc(x,72,10,'cyan',.42)),
    arrow(49,72,148,72,'amber'),arrow(176,72,275,72,'violet'),
    txt(35,42,start),txt(98,99,a,'amber'),txt(226,99,b,'violet'),txt(289,42,end));
  const levels=(lo,hi,value,target)=>sheet('The two marked levels are the only choices around this reading.',
    span(49,71,275,71,'muted'),disc(49,71,7,'cyan',.7),disc(275,71,7,'cyan',.7),
    txt(49,101,lo,'cyan'),txt(275,101,hi,'cyan'),txt(162,111,value,'amber'),txt(162,32,target));
  const format=(fixed,a,b,n)=>table('The new header is paid once, while the smaller entries save space each time.',
    ['Format','Header','Each'],['Old','none',a+' B'],['New',fixed+' B',b+' B'],['Entries',n,'']);
  routes.compression={
    name:'Compression',
    brief:'The weather station is running out of space. Compare ways to store a long series of repeated observations.',
    goal:'Measure the savings and account for lost precision or added overhead.',
    lessons:[
      lesson('Compare file sizes',
        'The compression ratio is original size divided by packed size. A ratio of four means one packed byte represents four original bytes. A saving is the difference between the two sizes.',
        'A 72 kB log packs into 12 kB. The ratio is 72 ÷ 12 = 6 and the saving is 60 kB.',
        (int,j)=>{
          const r=int(2,14),a=int(8,76),n=int(3,12);
          const view=(b,c)=>model('archive','Packing a log','Compare the original stack with the packed file.',[a*r,b,c],.47);
          if(!j)return ask(`A ${r*a} kB file packs into ${a} kB. What is the compression ratio as a single number?`,
            'Ratio',r,`Divide the original by the new size. ${r*a} ÷ ${a}`,view(a,'ratio ?'));
          if(j===1)return ask(`A ${a*r} kB file has a compression ratio of ${r}. Find its packed size.`,
            'Packed (kB)',a,`Divide by the ratio. ${a*r} ÷ ${r}`,view('?','ratio '+r));
          return ask(`Each of ${n} logs starts at ${a*r} kB and compresses by a factor of ${r}. How much space is saved across all logs?`,
            'Saved (kB)',n*a*(r-1),`Each packed log takes ${a} kB. Multiply the saving per log. ${n} × (${a*r} − ${a})`,view('?','ratio '+r));
        },'A compression factor is original size divided by packed size.'),
      lesson('Replace repeated labels',
        'A dictionary can store a label once. The file then holds a short reference for every occurrence, including the first. Count both the shared entry and all references.',
        'Writing a 9 byte label ten times takes 90 bytes. A 9 byte dictionary entry and ten 1 byte references use 19 bytes.',
        (int,j)=>{
          const length=int(8,30),ref=int(1,4),n=int(5,32),packed=length+ref*n;
          const view=count=>dictionary(length+' B dictionary entry',ref+' B ref',count);
          if(!j)return ask(`A dictionary stores a ${length} byte label once. Its ${n} appearances each need a ${ref} byte reference. Find the stored size.`,
            'Stored (B)',packed,`Pay for the dictionary once. ${length} + ${n} × ${ref}`,view(n+' appearances'));
          if(j===1)return ask(`A file uses ${packed} bytes including one ${length} byte dictionary entry. The rest are references of ${ref} byte${ref===1?'':'s'} each. How many references are there?`,
            'References',n,`Remove the entry and count references. (${packed} − ${length}) ÷ ${ref}`,view('? references'));
          return ask(`A label of ${length} bytes occurs ${n} times. A dictionary stores the label once plus ${ref} byte${ref===1?'':'s'} per occurrence. How many bytes does that save?`,
            'Saved (B)',length*n-packed,`Writing every label would use ${length*n} bytes. The dictionary format uses ${packed}. ${length*n} − ${packed}`,view(n+' appearances'));
        },'Use the sizes shown with no other overhead.'),
      lesson('Weight each symbol',
        'With variable-length codes, each symbol has its own bit cost. Multiply each count by its cost and add. Dividing total bits by symbol count gives the average cost.',
        'Ten A symbols at 1 bit and five B symbols at 4 bits use 10 + 20 = 30 bits. That averages 30 ÷ 15 = 2 bits per symbol.',
        (int,j)=>{
          const a=int(4,30),b=int(2,16),k=int(2,8),p=int(1,9);
          const codes=(left,right)=>table('Multiply each count by its own bit cost.',['Symbol','Count','Bits each'],['A',left,1],['B',right,k]);
          if(!j)return ask(`A log has ${a} copies of A at 1 bit each and ${b} of B at ${k} bits each. Find the total bit count.`,
            'Bits',a+k*b,`Combine both contributions. ${a} + ${b} × ${k}`,codes(a,b));
          if(j===1)return ask(`A log uses ${a+k*b} bits. Its ${a} copies of A cost 1 bit each. The rest are B at ${k} bits each. How many B symbols appear?`,
            'B symbols',b,`Remove the A symbols first. (${a+k*b} − ${a}) ÷ ${k}`,codes(a,'?'));
          return ask(`A log has ${p*a} copies of A at 1 bit each and ${(10-p)*a} of B at ${k} bits each. What is the average number of bits per symbol?`,
            'Bits per symbol',(p+(10-p)*k)/10,`Use ${a*(p+(10-p)*k)} bits for ${10*a} symbols. ${a*(p+(10-p)*k)} ÷ ${10*a}`,codes(p*a,(10-p)*a));
        }),
      lesson('Store a changing reading',
        'Delta coding stores a first value followed by signed differences. Add a change to recover the next value. Subtract an earlier value from a later one to find the change.',
        'A first reading of 42 and changes of +3 and −8 rebuild 45 and then 37. Check that 42 + 3 − 8 = 37.',
        (int,j)=>{
          const a=int(30,82),b=int(5,22),c=int(3,28);
          if(!j)return ask(`A series starts at ${a}, rises by ${b} and then changes by −${c}. Find the final reading.`,
            'Reading',a+b-c,`Apply the signed changes in order. ${a} + ${b} − ${c}`,changes(a,'+'+b,'−'+c,'?'));
          if(j===1)return ask(`A series starts at ${a} and first changes by −${c}. A positive change brings it to ${a+b}. What was that second change?`,
            'Increase',b+c,`The middle value is ${a-c}. Subtract it from the final reading. ${a+b} − ${a-c}`,changes(a,'−'+c,'?',a+b));
          return ask(`A series rises by ${b}, then falls by ${c}, ending at ${a+b-c}. Recover the original reading.`,
            'Start value',a,`Undo the fall, then undo the rise. ${a+b-c} + ${c} − ${b}`,changes('?','+'+b,'−'+c,a+b-c));
        }),
      lesson('Round to stored levels',
        'Quantization keeps a limited set of levels. Store the nearest allowed level. Absolute error is the distance between the stored value and the original, regardless of direction.',
        'Between 20 and 30, a reading of 27 is nearer 30. Storing 30 gives an absolute error of 3.',
        (int,j)=>{
          const step=2*int(10,18),lo=step*int(2,9),hi=lo+step,d=int(1,step/2-1),v=int(0,1)?lo+d:hi-d,n=int(3,12);
          const view=goal=>levels(lo,hi,'reading '+v,goal);
          if(!j)return ask(`A reading of ${v} lies between levels ${lo} and ${hi}. Which level does nearest rounding store?`,
            'Level',v-lo<hi-v?lo:hi,`The gaps are ${v-lo} and ${hi-v}. Choose the closer level. Stored reading`,view('? stored'));
          if(j===1)return ask(`The available levels around ${v} are ${lo} and ${hi}. What absolute error comes from storing the nearer one?`,
            'Error',d,`Use the smaller of the distances ${v-lo} and ${hi-v}. Absolute error`,view('? error'));
          return ask(`Each of ${n} readings equals ${v}. The surrounding levels are ${lo} and ${hi}. Find the sum of absolute errors after nearest rounding.`,
            'Total error',n*d,`Each reading moves ${d} unit${d===1?'':'s'} to the closer level. ${n} × ${d}`,view(n+' readings'));
        }),
      lesson('Recover the header cost',
        'Each smaller entry saves the difference in entry sizes. Those savings first pay for the new header. At exact equality the new file ties the old one. One more entry gives a strict saving.',
        'A 24 byte header and a saving of 4 bytes per entry break even at six entries. The seventh entry produces the first net saving.',
        (int,j)=>{
          const b=int(3,18),delta=int(2,11),a=b+delta,n=int(3,24),fixed=n*delta,m=int(2,16);
          const view=count=>format(fixed,a,b,count);
          if(!j)return ask(`The old entries take ${a} bytes each. The new entries take ${b} with a one-time ${fixed} byte header. How many entries make the sizes equal?`,
            'Entries',n,`Each entry saves ${delta} bytes. Cover the header. ${fixed} ÷ ${delta}`,view('?'));
          if(j===1)return ask(`A new format adds ${fixed} bytes once and shrinks each entry from ${a} to ${b} bytes. What is the fewest entries for a strictly smaller file?`,
            'Minimum entries',n+1,`At ${fixed} ÷ ${delta} = ${n} entries the files tie. Go one farther. ${n} + 1`,view('?'));
          return ask(`A log contains ${n+m} entries. Changing each from ${a} to ${b} bytes adds one header of ${fixed} bytes. Find the net saving.`,
            'Saved (B)',m*delta,`The entries save ${(n+m)*delta} bytes before the header. ${(n+m)*delta} − ${fixed}`,view(n+m));
        },'The old format has no header. B means bytes.')
    ]
  };

  /* Search · locating labels in a public library of star charts */
  parts.shelf=(s,n,slot,direction)=>{
    slab(s,[-3.35,-1,-1.18],[3.35,1,-.94],'slate');
    const count=Math.min(27,n),dx=6.25/count;
    for(let i=0;i<count;i++){
      const x=dx*i-3.125;
      slab(s,[x,-.84,-.93],[x+dx*.88,.84,.64+i%3*.15],i%2?'blue':'teal');
    }
    push(s,[-2.85*direction,0,1.52],[2.85*direction,0,1.52],'amber',3);
    note(s,[-2,-1.2,-1.5],n+' books');note(s,[1.46,-1.2,-1.5],slot,'amber');
  };
  const positions=(lo,hi,label,detail)=>sheet('Use position numbers, increasing from left to right.',
    line(31,61,293,61,'muted',4),disc(31,61,7,'cyan',.7),disc(293,61,7,'cyan',.7),
    txt(31,93,lo,'cyan'),txt(293,93,hi,'cyan'),txt(162,60,label),txt(162,17,detail));
  const cut=(low,checked,high,keep)=>sheet('A checked label separates the smaller labels from the larger ones.',
    rect(15,47,115,39,keep==='right'?'muted':'cyan',.35),rect(194,47,115,39,keep==='left'?'muted':'cyan',.35),
    txt(73,67,'smaller'),txt(252,67,'larger'),disc(162,66,19,'amber',.25),txt(162,66,checked,'amber'),
    txt(61,110,low),txt(263,110,high),txt(162,18,'checked position','amber'));
  parts.split=(s,before,after,count)=>{
    const a=[-2.7,0,0];
    slab(s,[-3.2,-.68,-.96],[-2.21,.68,.96],'slate');
    for(const sign of [-1,1]){
      const b=[0,sign*1.6,0];
      push(s,a,b,'amber',2.7);
      slab(s,[-.45,b[1]-.42,-.54],[.45,b[1]+.42,.54],'teal');
      for(const j of [-1,1]){
        const y=b[1]+j*.73;
        push(s,b,[2.48,y,0],'cyan',2);
        slab(s,[2.48,y-.28,-.28],[3,y+.28,.28],'blue');
      }
    }
    note(s,[-3,0,1.23],before);note(s,[2.12,-1,-.98],after);note(s,[.13,.6,1.43],count,'amber');
  };
  const neighbors=(a,target,b,unknown)=>sheet('The target sits between two adjacent sorted entries.',
    line(30,62,294,62,'muted',2),disc(30,62,7,'cyan',.8),disc(294,62,7,'violet',.8),
    arrow(30+264*(target-a)/(b-a),105,30+264*(target-a)/(b-a),62,'amber'),
    txt(30,39,a,'cyan'),txt(294,39,b,'violet'),txt(162,120,'target '+target,'amber'),txt(162,12,unknown));
  const library=(size,index,position)=>table('Shelves and positions both start with one.',
    ['Shelf capacity','Shelf','On shelf'],[size,index,position]);
  routes.search={
    name:'Search',
    brief:'A visitor wants one chart from the library. Compare a shelf scan, a sorted search and a numbered catalog.',
    goal:'Use order and indexing to reduce the number of checks.',
    lessons:[
      lesson('Scan the shelf',
        'A linear search examines one item after another. Count the first item as check one. If the title is missing, inspect the entire shelf.',
        'On a shelf of 14 books, a title at position 9 from the left is the sixth book from the right. Count 14 − 9 + 1 = 6 checks.',
        (int,j)=>{
          const n=int(9,25),k=int(2,n-2),start=int(2,n-3);
          const view=(slot,dir)=>model('shelf','A row of numbered books','The arrow marks the direction of the scan.',[n,slot,dir],.31);
          if(!j)return ask(`A shelf has ${n} books. The title sits at position ${k} from the left. Start at the right end. How many books do you check?`,
            'Checks',n-k+1,`Include the matching book. ${n} − ${k} + 1`,view('left slot '+k,-1));
          if(j===1)return ask(`An unordered shelf contains ${n} books. The first ${start} checks found no match. If the title is absent, how many more checks are needed?`,
            'Checks left',n-start,`Every unchecked book is still possible. ${n} − ${start}`,view(start+' checked',1));
          const pos=n-start+1;
          return ask(`The shelf holds ${n} books. One unsuccessful scan checks every book. A second scan finds a different title at position ${pos} from the left, starting from the right. How many checks in all?`,
            'Total checks',n+start,`The second scan takes ${n} − ${pos} + 1 = ${start} checks. ${n} + ${start}`,view('left slot '+pos,-1));
        },'Each scan checks one label at a time. Positions start at 1.'),
      lesson('Choose the midpoint',
        'The first and last positions of a sorted interval are both included. Average their position numbers. If the result ends in one half, choose the lower position.',
        'From positions 12 through 21, the midpoint is (12 + 21) ÷ 2 = 16.5. The lower middle is position 16.',
        (int,j)=>{
          const lo=int(2,40),m=int(3,19),hi=lo+2*m;
          const view=(left,right)=>positions(left,right,'middle ?','both ends included');
          if(!j)return ask(`Search positions ${lo} through ${hi}. Which position lies in the middle?`,
            'Middle position',lo+m,`Average the two endpoints. (${lo} + ${hi}) ÷ 2`,view(lo,hi));
          if(j===1)return ask(`The range runs from position ${lo} through ${hi+1}. What position is the lower middle?`,
            'Middle position',lo+m,`The average is ${lo+m+.5}. Drop the half. Lower middle`,view(lo,hi+1));
          return ask(`A sorted run starts at position ${lo} and contains ${2*m+2} items. Find the lower middle position.`,
            'Middle position',lo+m,`The last position is ${lo} + ${2*m+2} − 1 = ${hi+1}. Round down the average ${lo+m+.5}. Lower middle`,
            positions(lo,'last ?','middle ?',2*m+2+' positions'));
        }),
      lesson('Discard an interval',
        'If a checked label is too small in an increasing list, discard it and everything before it. If too large, discard it and everything after it. Count both surviving endpoints.',
        'Positions 8 through 18 remain. Position 13 is too small. That leaves positions 14 through 18, or 5 choices.',
        (int,j)=>{
          const lo=int(3,30),mid=lo+int(4,24),hi=mid+int(3,25),end=int(mid+2,hi);
          const view=dir=>cut('from '+lo,mid,'to '+hi,dir);
          if(!j)return ask(`Search positions ${lo} through ${hi}. The label at ${mid} is too small. How many possible positions remain?`,
            'Choices',hi-mid,`The first survivor is ${mid+1}. Count through ${hi}. ${hi} − ${mid}`,view('right'));
          if(j===1)return ask(`Search positions ${lo} through ${hi}. The label at ${mid} is too large. How many choices remain?`,
            'Choices',mid-lo,`Keep positions ${lo} through ${mid-1}. ${mid} − ${lo}`,view('left'));
          return ask(`A sorted search finds position ${mid} too small and position ${end} too large. How many positions between those checks could still match?`,
            'Choices',end-mid-1,`Exclude both checked positions. ${end} − ${mid} − 1`,positions(mid,end,'? still possible','both endpoints excluded'));
        },'The list is sorted in increasing order and the requested item exists.'),
      lesson('Halve the candidates',
        'A yes-or-no question splits the remaining candidates into two equal groups. Each answer halves the count. To work backward, double once per answer.',
        'Starting with 32 choices, three answers leave 16, then 8, then 4 choices.',
        (int,j)=>{
          const steps=int(2,6),more=int(2,10),n=2**(steps+more),rest=2**more;
          const view=(a,b,count)=>model('split','An equal split at each step','Each answer keeps only one of two equal groups.',[a,b,count],.84);
          if(!j)return ask(`Begin with ${n} candidates and halve the set ${steps} times. How many remain?`,
            'Candidates',rest,`Divide by two for every answer. ${n} ÷ ${2**steps}`,view(n+' initially','? left',steps+' splits'));
          if(j===1)return ask(`After ${steps} equal halvings, ${rest} candidates remain. How many were there at first?`,
            'Candidates',n,`Undo each halving by doubling. ${rest} × ${2**steps}`,view('? initially',rest+' left',steps+' splits'));
          return ask(`A search starts with ${n} equally possible charts. It has already halved the list ${steps} times. How many more halvings leave a single chart?`,
            'Extra halvings',more,`There are ${rest} choices left. Double from 1 until reaching ${rest}. The number of extra halvings`,
            view(n+' initially','one left',steps+' done'));
        },'Every split is exact. The answer tells us which half to keep.'),
      lesson('Choose the nearer entry',
        'When the exact target is missing, find its two neighbors in sorted order. The smaller gap identifies the nearer neighbor. In a tie both are equally close.',
        'A target of 72 lies between 65 and 75. The gaps are 7 and 3, so the nearest entry is 75.',
        (int,j)=>{
          const d=int(3,14),extra=int(2,18),lo=int(12,79),hi=lo+2*d+extra,m=lo+d+(int(0,1)?extra:0);
          const view=goal=>neighbors(lo,m,hi,goal);
          if(!j)return ask(`The target ${m} lies between adjacent entries ${lo} and ${hi}. Which entry is closer?`,
            'Nearest entry',m-lo<hi-m?lo:hi,`Compare the gaps ${m-lo} and ${hi-m}. The nearer entry`,view('? nearest entry'));
          if(j===1)return ask(`A target of ${m} has sorted neighbors ${lo} and ${hi}. How far away is the nearest one?`,
            'Distance',d,`The two distances are ${m-lo} and ${hi-m}. The smaller distance`,view('? distance'));
          return ask(`A search for ${m} finds neighbors ${lo} and ${hi}. How much closer is the nearer entry than the farther one?`,
            'Advantage',extra,`The gaps are ${m-lo} and ${hi-m}. Subtract the smaller gap. ${d+extra} − ${d}`,view('? gap difference'));
        }),
      lesson('Use the shelf index',
        'To locate an item numbered from one, subtract one and count the complete shelves before it. The leftover count plus one gives its position on the next shelf.',
        'At 8 items per shelf, item 19 has 18 items before it. Two full shelves and 2 more items put it on shelf 3 at position 3.',
        (int,j)=>{
          const capacity=int(8,28),index=int(3,22),slot=int(1,capacity),id=(index-1)*capacity+slot;
          if(!j)return ask(`A shelf holds ${capacity} charts. Chart numbers start at one. Which shelf contains chart ${id}?`,
            'Shelf',index,`Of the ${id-1} preceding charts, ${index-1} full shelves come first. Add one. ${index-1} + 1`,library(capacity,'?','chart '+id));
          if(j===1)return ask(`Each shelf holds ${capacity} charts. Find the chart number at position ${slot} on shelf ${index}.`,
            'Chart number',id,`Skip ${index-1} complete shelves. ${index-1} × ${capacity} + ${slot}`,library(capacity,index,slot));
          return ask(`An archive places ${capacity} charts on each shelf. What is chart ${id}’s position within its own shelf?`,
            'Position',slot,`There are ${index-1} full shelves before it. ${id} − ${index-1} × ${capacity}`,library(capacity,'chart '+id,'?'));
        },'Charts, shelves and positions are numbered from 1. Each shelf fills in order.')
    ]
  };

  /* Computer graphics · a toy renderer for the star map */
  parts.fan=(s,n,more,goal)=>{
    const p=i=>[2.55*cos(i*TAU/n),2.55*sin(i*TAU/n),0];
    // An intact face, never a countable fan of the triangles being asked for.
    const shape=seq(n,p);
    face(s,shape,'teal',.75);
    for(let i=0;i<n;i++)edge(s,p(i),p((i+1)%n),'cyan',1.8);
    s.point(p(0),{color:s.colors.amber,size:5});
    note(s,[-2,0,.66],n+' sides','cyan');note(s,[.85,2.4,.48],more);note(s,[.75,-2.4,-.14],goal);
  };
  parts.mesh=(s,x,y,goal)=>{
    const at=(i,j)=>[(i-2)*1.5,(j-1.5)*1.1,.45*sin(i*1.7+j*.7)];
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1);
      face(s,[a,b,c],'teal',.78);face(s,[a,c,d],'blue',.78);
      for(const [l,r] of [[a,b],[b,c],[c,d],[d,a]])edge(s,l,r,'ivory',1.3);
    }
    s.point(at(2,1),{color:s.colors.amber,size:5.4});
    note(s,[-2.23,-1.74,-.63],x+' across');note(s,[2.16,1.61,.9],y+' deep');note(s,[.15,0,1.41],goal,'amber');
  };
  const transform=(x,k,t,goal)=>flow('Read these operations in order from left to right.',
    ['Start',x],['Scale','× '+k],['Shift','+ '+t],['End',goal]);
  parts.project=(s,width,depth,focal,target)=>{
    const p=[-3,0,0];
    for(const sign of [-1,1]){
      const end=[3.1,sign*1.85,0];
      edge(s,p,end,'amber',2);
    }
    slab(s,[2.94,-1.85,-.66],[3.15,1.85,.66],'cyan',.8);
    face(s,[[-.47,-1.46,-1.08],[-.47,1.46,-1.08],[-.47,1.46,1.08],[-.47,-1.46,1.08]],'blue',.38);
    edge(s,[-.47,-.77,0],[-.47,.77,0],'lime',4);
    s.point(p,{color:s.colors.amber,size:5});
    note(s,[2.6,0,1.4],width+' m','cyan');note(s,[0,-1,-1.46],depth+' m deep');
    note(s,[-2.8,0,1.4],focal+' px lens');note(s,[-.44,0,.5],target+' px','lime');
  };
  parts.depth=(s,near,far,ask)=>{
    const x=a=>-3.2+6*a/(near+far)*1.42;
    edge(s,[-3.2,0,0],[x(far)+.2,0,0],'ivory',1.7,{dash:[4,4]});
    slab(s,[-3.4,-.37,-.37],[-2.72,.37,.37],'slate');
    for(const [d,c] of [[near,'cyan'],[far,'amber']]){
      slab(s,[x(d)-.04,-1.25,-1.2],[x(d)+.04,1.25,1.2],c,.62);
      note(s,[x(d),0,d===far?1.56:-1.56],d+' m',c);
    }
    note(s,[-2.8,0,1.22],ask);
  };
  const budget=(rate,work,time)=>sheet('Each frame must be ready before its next deadline.',
    seq(3,i=>[rect(21+i*94,41,90,46,'cyan',.22),line(17+i*94,31,17+i*94,96,'amber',1.5,true)]),
    line(299,31,299,96,'amber',1.5,true),txt(159,118,rate,'cyan'),txt(159,64,work),txt(159,13,time,'amber'));
  routes.graphics={
    name:'Graphics',
    brief:'Build a rocky planet from flat polygons. Find which surfaces the camera can see and how long each frame can take.',
    goal:'Turn a simple mesh into a timed sequence of images.',
    lessons:[
      lesson('Split a polygon',
        'On a convex face, choose one corner and join it to the other nonadjacent corners. The fan has two fewer triangles than the polygon has sides.',
        'A hexagon has 6 sides. One corner anchors a fan of 6 − 2 = 4 triangles.',
        (int,j)=>{
          const n=int(5,18),m=int(2,9),k=int(3,16);
          const view=(extra,target)=>model('fan','One convex face','Start the fan at the gold corner.',[n,extra,target],.95);
          if(!j)return ask(`A convex panel has ${n} sides. How many triangles form a fan covering it?`,
            'Triangles',n-2,`Subtract two from the side count. ${n} − 2`,view('one panel','? triangles'));
          if(j===1)return ask(`The renderer receives ${m} separate convex panels with ${n} sides each. How many triangles does it draw?`,
            'Triangles',m*(n-2),`Each panel contributes ${n-2} triangles. ${m} × ${n-2}`,view(m+' panels','? triangles'));
          return ask(`A mesh has ${m} convex faces with ${n} sides each plus ${k} separate quadrilateral faces. How many triangles cover all faces?`,
            'Triangles',m*(n-2)+k*2,`Each quadrilateral makes two triangles. ${m} × (${n} − 2) + 2 × ${k}`,view(m+' panels','+'+k+' quads'));
        },'Use only the existing corners.'),
      lesson('Share mesh vertices',
        'A vertex is a corner. A grid with a given number of tiles across has one more column of corner points. Add one along each direction, then multiply for the distinct vertices.',
        'A mesh of 5 tiles by 3 tiles needs 6 × 4 = 24 distinct corners. Storing four vertices for every tile separately would use 60.',
        (int,j)=>{
          const a=int(6,20),b=int(5,14);
          const view=(across,deep,target)=>model('mesh','Detail of a terrain grid','The gold vertex belongs to several nearby tiles.',[across,deep,target],.72);
          if(!j)return ask(`A rectangular terrain has ${a} tiles across and ${b} tiles deep. How many distinct vertices form it?`,
            'Vertices',(a+1)*(b+1),`Use one more row and column of points. (${a} + 1) × (${b} + 1)`,view(a,b,'? vertices'));
          if(j===1)return ask(`A grid mesh uses ${(a+1)*(b+1)} distinct vertices. It has ${b} rows of tiles. How many tiles fit across?`,
            'Tiles across',a,`There are ${b+1} rows of points. Find the columns of points and subtract one. ${(a+1)*(b+1)} ÷ ${b+1} − 1`,view('?',b,(a+1)*(b+1)+' vertices'));
          return ask(`A grid has ${a} by ${b} tiles. How many vertex records are saved by sharing corners instead of storing four per tile?`,
            'Records saved',4*a*b-(a+1)*(b+1),`Separate tiles use ${4*a*b} records. Shared corners use ${(a+1)*(b+1)}. ${4*a*b} − ${(a+1)*(b+1)}`,view(a,b,'? saved'));
        }),
      lesson('Order two transforms',
        'Scaling about the origin multiplies a coordinate. Translating right adds to it. If you translate first, the scale also multiplies the shift. Undo a sequence in reverse order.',
        'Start at 4. Scale by 3, then add 5 to get 17. Shift first and the result is (4 + 5) × 3 = 27.',
        (int,j)=>{
          const x=int(3,27),k=int(2,7),t=int(4,23),end=x*k+t;
          if(!j)return ask(`A point starts at x = ${x}. Scale about zero by ${k}, then shift right ${t} units. Find the new coordinate.`,
            'Final x',end,`Scale the original coordinate before adding. ${x} × ${k} + ${t}`,transform(x,k,t,'?'));
          if(j===1)return ask(`After scaling by ${k} about zero and shifting right ${t}, a point reaches x = ${end}. What was its starting coordinate?`,
            'Initial x',x,`Undo the shift before the scale. (${end} − ${t}) ÷ ${k}`,transform('?',k,t,end));
          return ask(`Starting from x = ${x}, compare a scale by ${k} then a right shift of ${t} with the same operations reversed. How much larger is the shift-first result?`,
            'Difference',t*(k-1),`Scaling first gives ${end}. Shifting first gives ${(x+t)*k}. ${(x+t)*k} − ${end}`,transform(x,k,t,'?'));
        }),
      lesson('Project a marker',
        'A perspective camera draws a front-facing marker with pixel width equal to its real width times the focal length in pixels divided by depth. Use the same real length unit for width and depth.',
        'A 2 m marker at 20 m depth with a focal length of 600 pixels appears 2 × 600 ÷ 20 = 60 pixels across.',
        (int,j)=>{
          const k=int(5,18),w=int(2,9),d=k*w,f=10*k*int(3,15),pixels=f/k;
          const view=(depth,target)=>model('project','Perspective projection','The green segment is the image on the screen.',[w,depth,f,target],.71,-1.18);
          if(!j)return ask(`A marker is ${w} m wide and ${d} m deep in the view. The camera’s focal length is ${f} pixels. Find its image width.`,
            'Width (px)',pixels,`Multiply by focal length and divide by depth. ${w} × ${f} ÷ ${d}`,view(d,'?'));
          if(j===1)return ask(`A ${w} m marker appears ${pixels} pixels wide. The focal length is ${f} pixels. How far is the marker from the camera along the view axis?`,
            'Depth (m)',d,`Rearrange the projection. ${w} × ${f} ÷ ${pixels}`,view('?',pixels));
          const move=int(1,k-1)*w;
          return ask(`A ${w} m marker is at depth ${d+move} m. It moves ${move} m toward the camera. With focal length ${f} pixels, find the new image width.`,
            'Width (px)',pixels,`New depth is ${d+move} − ${move} = ${d} m. ${w} × ${f} ÷ ${d}`,view(d+move,'?'));
        },'Use a perspective camera. The marker faces the lens.'),
      lesson('Resolve overlapping faces',
        'A depth buffer stores how far the visible surface is along each view ray. In our model a smaller positive distance wins. Compare all the faces covering a given pixel.',
        'At 15 m and 9 m, the 9 m face hides the other one. Bringing the far face forward 7 m changes its depth to 8 m and makes it visible.',
        (int,j)=>{
          const a=int(5,29),gap=int(4,19),b=a+gap,travel=int(1,a-1);
          const view=target=>model('depth','Overlapping panels','Both faces cover the central ray from the camera.',[a,b,target],.48,-1.05,5.6);
          if(!j)return ask(`A gold panel at ${b} m overlaps a blue panel at ${a} m. The camera moves ${travel} m straight toward them. What is the new depth of the visible face?`,
            'Depth (m)',a-travel,`The blue face is nearer. Subtract the forward movement. ${a} − ${travel}`,view('? visible'));
          if(j===1)return ask(`A face at ${a} m hides one at ${b} m. How far must the hidden face move toward the camera to reach exactly the same depth?`,
            'Travel (m)',gap,`Close the gap between them. ${b} − ${a}`,view('? gap'));
          return ask(`A face at ${b} m moves ${travel+gap} m toward the camera. The other stays at ${a} m. What is the new visible depth where they overlap?`,
            'Depth (m)',a-travel,`The moving face crosses in front. Its new depth is less than ${a} m. ${b} − ${travel+gap}`,view('? after move'));
        },'Treat both surfaces as opaque and use positive distances from the camera.'),
      lesson('Fit the frame budget',
        'Divide 1000 milliseconds by frames per second to find one frame’s time budget. Subtract time spent on drawing and other tasks to find what is left.',
        'At 25 frames per second each frame gets 40 ms. Drawing takes 22 ms and labels take 5 ms, leaving 40 − 22 − 5 = 13 ms.',
        (int,j)=>{
          const fps=pick(int,[8,10,16,20,25,32,40,50,80,100]),ms=1000/fps,cost=int(3,8),extra=int(2,13);
          const view=(used,goal)=>budget(fps+' frames per second',used,goal);
          if(!j)return ask(`Render ${fps} equally timed frames per second. How many milliseconds may each frame take?`,
            'Budget (ms)',ms,`Divide one second equally. 1000 ÷ ${fps}`,view('one frame','? ms per frame'));
          if(j===1)return ask(`At ${fps} frames per second, drawing consumes ${cost} ms per frame. How much frame time remains?`,
            'Remaining (ms)',ms-cost,`The frame allowance is ${ms} ms. ${ms} − ${cost}`,view(cost+' ms used','? ms left'));
          return ask(`At ${fps} frames per second, drawing takes ${ms-cost} ms and effects take ${cost+extra} ms per frame in sequence. How far over budget is each frame?`,
            'Overrun (ms)',extra,`The frame budget is ${ms} ms. Add both costs and subtract it. ${ms-cost} + ${cost+extra} − ${ms}`,view('draw + effects','? ms over'));
        },'1000 ms = 1 second.')
    ]
  };

  /* Networks · moving a stream of model packets */
  parts.packet=(s,payload,header,count)=>{
    for(let i=0;i<3;i++){
      const y=i*1.32-1.95,x=.56*(i-1);
      slab(s,[x-2.3,y,-.47],[x-1.41,y+1,.47],'amber');
      slab(s,[x-1.33,y,-.47],[x+2.3,y+1,.47],'teal');
    }
    note(s,[-2.25,0,1.32],header,'amber');note(s,[1.64,0,1.32],payload,'cyan');
    note(s,[0,-1,-1.4],count);
  };
  parts.relay=(s,labels,goal)=>{
    for(let i=0;i<=labels.length;i++){
      const x=5.6*i/labels.length-2.8;
      slab(s,[x-.38,-.65,-.59],[x+.38,.65,.59],i===0?'teal':i===labels.length?'amber':'slate');
      if(i<labels.length){
        const w=5.6/labels.length;
        push(s,[x+.4,0,0],[x+w-.4,0,0],'cyan');
        note(s,[x+w/2,0,i%2?-1.24:1.24],labels[i]);
      }
    }
    note(s,[0,-1.4,-1.36],goal);
  };
  const signal=(distance,rate,goal)=>sheet('A pulse travels across the link at the marked speed.',
    line(23,62,303,62,'muted',2),disc(23,62,9,'cyan',.7),disc(303,62,9,'amber',.7),
    arrow(103,62,211,62,'cyan',4),txt(160,89,rate,'cyan'),txt(160,117,goal),
    span(23,39,303,39),txt(160,16,distance,'amber'));
  const pipeline=(links,packets,step)=>sheet('Successive packets can use different links in the same interval.',
    line(32,65,292,65,'muted',3),
    seq(links,i=>packets==='?'||i<packets?
      rect(32+(i+.5)*260/links-7,56,14,18,['violet','amber','cyan'][i%3],.6):[]),
    seq(links+1,i=>disc(32+i*260/links,65,5,'ink',.7)),txt(83,112,links+' links','cyan'),
    txt(235,112,packets+' packets','amber'),txt(162,20,step));
  routes.network={
    name:'Networks',
    brief:'The planetarium needs a fresh set of charts. Follow the packets from the archive to the dome through a miniature network.',
    goal:'Separate the time spent sending bits from the time they spend traveling.',
    lessons:[
      lesson('Time a transmission',
        'The link rate tells how many bits leave each second. Divide the number of bits by the rate for the sending time. A byte contains eight bits.',
        'A 90 byte postcard holds 720 bits. At 120 bits per second the last bit leaves after 720 ÷ 120 = 6 seconds.',
        (int,j)=>{
          const r=8*int(6,44),t=int(3,22),b=r*t/8;
          const view=(amount,target)=>flow('Data move into the link at a fixed rate.',['Message',amount],['Bits per s',r],['Time',target]);
          if(!j)return ask(`A sender has ${r*t} bits to send over a link carrying ${r} bits per second. How long does sending take?`,
            'Time (s)',t,`Group the bits by seconds. ${r*t} ÷ ${r}`,view(r*t+' bits','? s'));
          if(j===1)return ask(`A postcard takes ${b} bytes. The link sends ${r} bits each second. How long until the last bit leaves?`,
            'Time (s)',t,`Each byte contributes eight bits. ${b} × 8 ÷ ${r}`,view(b+' B','? s'));
          return ask(`The link can send ${r} bits per second for ${t} seconds. How many bytes of chart data can it send?`,
            'Bytes',b,`Convert all sent bits into bytes. ${r} × ${t} ÷ 8`,view('? B',t+' s'));
        },'One byte (B) contains 8 bits. Ignore headers.'),
      lesson('Follow the pulse',
        'Sending a message and crossing a link take separate amounts of time. A pulse takes distance divided by propagation speed to cross once. The last bit travels too.',
        'A pulse traveling 200 km each millisecond crosses 800 km in 4 ms. If sending takes 3 ms, the last bit arrives after 7 ms.',
        (int,j)=>{
          const speed=pick(int,[150,180,200,250]),t=int(3,21),d=speed*t,send=int(2,16);
          const view=(dist,time)=>signal(dist+' km',speed+' km per ms',time);
          if(!j)return ask(`A model link spans ${d} km. Its signal travels at ${speed} km per millisecond. Find the one-way travel time.`,
            'Travel (ms)',t,`Divide distance by speed. ${d} ÷ ${speed}`,view(d,'? ms one way'));
          if(j===1)return ask(`A pulse traveling ${speed} km per millisecond returns after ${2*t} ms. It came straight back with no delay. How long is the link one way?`,
            'Length (km)',d,`The pulse crosses twice. ${speed} × ${2*t} ÷ 2`,view('?',2*t+' ms round trip'));
          return ask(`Sending takes ${send} ms. The link spans ${d} km and signals travel ${speed} km per millisecond. How long after sending begins does the last bit arrive?`,
            'Arrival (ms)',send+t,`The last bit also travels for ${d} ÷ ${speed} = ${t} ms. ${send} + ${t}`,view(d,send+' ms to send'));
        },'The model uses milliseconds (ms) throughout.'),
      lesson('Pack a message',
        'A packet holds message bytes and a separate header. Divide the message size by the payload limit and round up. Every packet needs a header, even when only partly filled.',
        'For 93 bytes and a payload limit of 40 bytes, make three packets. With a 6 byte header on each, send 93 + 18 = 111 bytes.',
        (int,j)=>{
          const limit=int(3,16)*10,n=int(3,19),b=limit*n-int(1,limit-1),h=int(3,14);
          const view=(header,total)=>model('packet','Typical packets','Gold headers travel with the blue message data.',[limit+' B limit',header,total]);
          if(!j)return ask(`Split ${b} message bytes into packets carrying at most ${limit} message bytes each. What is the minimum packet count?`,
            'Packets',n,`There are ${n-1} full packets and ${b-limit*(n-1)} bytes left over. ${n-1} + 1`,view('header',b+' B message'));
          if(j===1)return ask(`Pack ${b} bytes with a payload limit of ${limit} bytes. Each packet adds a ${h} byte header. How many header bytes travel in all?`,
            'Headers (B)',n*h,`Round ${b} ÷ ${limit} up to ${n} packets. Each has its own header. ${n} × ${h}`,view(h+' B header',b+' B message'));
          return ask(`A file holds ${b} bytes. Packets carry up to ${limit} bytes of data plus a ${h} byte header each. How many bytes are sent in total?`,
            'Sent (B)',b+n*h,`The last partial packet brings the count to ${n}. Add all headers. ${b} + ${n} × ${h}`,view(h+' B header',b+' B file'));
        },'Use as few packets as possible. There is no padding. B means bytes.'),
      lesson('Find the bottleneck',
        'In a continuous stream, every packet passes each gate. The slowest gate sets the largest sustainable rate. Raising a faster gate’s capacity has no effect on that limit.',
        'Gates pass 12, 7 and 10 packets per second. A full stream delivers 7 each second, or 35 in 5 seconds.',
        (int,j)=>{
          const a=int(4,24),b=int(4,24),c=int(4,24),rate=min(a,b,c),t=int(3,20),need=max(a,b,c)+int(2,9);
          const view=target=>model('relay','Three gates in series','Each label shows a gate’s capacity per second.',[[a,b,c],target],.28,-1.4);
          if(!j)return ask(`Successive gates pass up to ${a}, ${b} and ${c} packets per second. How many packets can a steady stream deliver in ${t} seconds?`,
            'Packets',rate*t,`The limiting rate is ${rate} per second. ${rate} × ${t}`,view(t+' s'));
          if(j===1)return ask(`Three gates can pass ${a}, ${b} and ${c} packets per second. At full steady flow, how many seconds does it take to deliver ${t*rate} packets?`,
            'Time (s)',t,`Use the lowest capacity, ${rate} per second. ${t*rate} ÷ ${rate}`,view(t*rate+' packets'));
          return ask(`Capacities are ${a}, ${b} and ${c} packets per second. We want ${need} packets per second. How far below the target rate is our best steady stream?`,
            'Shortfall per s',need-rate,`The smallest capacity limits delivery to ${rate} per second. ${need} − ${rate}`,view('target '+need));
        },'The route is already full and has a continuous supply. Each packet visits all gates.'),
      lesson('Wait for the whole packet',
        'A store-and-forward relay must receive the entire packet before sending it again. For one packet, add the sending and travel times on every link, plus any relay wait.',
        'If the first link takes 3 ms, the relay waits 2 ms and the next link takes 8 ms, the complete packet arrives after 13 ms.',
        (int,j)=>{
          const a=int(2,17),b=int(3,21),delay=int(2,15),n=int(3,9);
          const view=(left,right,mid)=>model('relay','Store and forward','The central relay receives before it sends.',[[left+' ms',right+' ms'],mid],.4);
          if(!j)return ask(`One packet takes ${a} ms on the first link and ${b} ms on the second. The relay sends as soon as the whole packet arrives. What is the total time?`,
            'Time (ms)',a+b,`Count the two links in sequence. ${a} + ${b}`,view(a,b,'no wait'));
          if(j===1)return ask(`A packet reaches the far end after ${a+b+delay} ms. Its links take ${a} and ${b} ms. How long did the relay wait before forwarding it?`,
            'Wait (ms)',delay,`Subtract both link times from the total. ${a+b+delay} − ${a} − ${b}`,view(a,b,'? ms wait'));
          return ask(`A packet crosses ${n} equal links. Each needs ${a} ms for sending and ${b} ms for travel. Relays between links wait ${delay} ms each. Find the total time.`,
            'Time (ms)',n*(a+b)+(n-1)*delay,`Count ${n} links and ${n-1} waits. ${n} × (${a} + ${b}) + ${n-1} × ${delay}`,
            table('A relay wait occurs between links only.',['Links','Send','Travel','Wait'],[n,a+' ms',b+' ms',delay+' ms']));
        },'One packet travels from end to end. Each relay first receives it completely.'),
      lesson('Fill the pipeline',
        'Each link carries one whole packet per interval. The first delivery takes one interval per link. After that a packet arrives every interval because different links work together.',
        'Send 5 packets across 3 links. The first arrives after 3 intervals and the rest need 4 more. The final arrival is after 7 intervals.',
        (int,j)=>{
          const l=int(2,9),n=int(3,21),t=int(2,12),slots=l+n-1;
          if(!j)return ask(`Stream ${n} packets over ${l} equal links. How many intervals pass before all arrive?`,
            'Intervals',slots,`The first arrival takes ${l} intervals. Count the other ${n-1}. ${l} + ${n-1}`,pipeline(l,n,'? intervals'));
          if(j===1)return ask(`A stream of ${n} packets crosses ${l} links. Each link takes ${t} ms per packet. How long until the last delivery?`,
            'Time (ms)',slots*t,`The last arrival is after ${l} + ${n} − 1 = ${slots} intervals. ${slots} × ${t}`,pipeline(l,n,t+' ms per interval'));
          return ask(`A stream across ${l} links takes ${t} ms per interval. Its last packet arrives after ${slots*t} ms. How many packets were sent?`,
            'Packets',n,`There are ${slots} intervals. The first packet arrives at interval ${l}. ${slots} − ${l} + 1`,pipeline(l,'?',t+' ms per interval'));
        },'Start with empty links. Every interval each link can forward one full packet received earlier. Send continuously with no extra delays.')
    ]
  };

  /* Transport · the regatta on a model lake */
  parts.boat=(s,speed,time,distance,drift)=>{
    face(s,[[-3.5,-1.34,-.8],[3.5,-1.34,-.8],[3.5,1.34,-.8],[-3.5,1.34,-.8]],'blue',.35);
    for(const y of [-.74,.74])path(s,t=>[6.45*t-3.2,y-.1*sin(t*24),-.76],'teal',1.6,36);
    const tip=[1.48,0,-.26];
    for(const sign of [-1,1]){
      const a=[-1.34,sign*.54,-.28],b=[-.84,sign*.26,-.77],c=[.92,sign*.19,-.77];
      face(s,[a,b,c,tip],'amber');
      face(s,[a,tip,[-1.34,0,-.28]],'slate');
      edge(s,a,tip);
    }
    edge(s,[-.1,0,-.28],[-.1,0,1.86],'ivory',3);
    face(s,[[-.1,0,1.7],[-1.32,.18,.02],[-.1,0,.02]],'cyan');
    face(s,[[.03,0,1.44],[.03,0,.02],[1.23,.26,.02]],'ivory');
    push(s,[1.62,0,-.26],[3.2,0,-.26]);
    if(drift)push(s,[-1.1*drift,-1.26,-.77],[1.1*drift,-1.26,-.77],'cyan',3);
    note(s,[2.47,0,.84],speed,'amber');note(s,[-2.47,0,.88],time,'cyan');
    note(s,[0,-1,-1.33],distance);
  };
  const zig=(leg,progress,target)=>sheet('Each diagonal leg gains the same amount along the course.',
    line(26,43,298,43,'muted',1.6,true),
    seq(4,i=>arrow(26+68*i,i%2?95:43,94+68*i,i%2?43:95,'cyan')),
    span(26,29,94,29,'amber'),txt(71,12,progress,'amber'),txt(73,118,leg,'cyan'),txt(236,118,target));
  const delays=(n,per,stop)=>sheet('A pause occurs at every join between successive legs.',
    seq(n,i=>line(29+i*264/n,i%2?86:50,29+(i+1)*264/n,i%2?50:86,'cyan',3)),
    seq(n-1,i=>disc(29+(i+1)*264/n,i%2?50:86,5.4,'amber',.8)),
    txt(85,118,n+' legs','cyan'),txt(230,118,per,'cyan'),txt(162,19,stop,'amber'));
  const chase=(slow,fast,gap)=>sheet('The faster boat closes the gap from behind.',
    arrow(42,42,136,42,'cyan',3),arrow(162,90,233,90,'amber',3),
    line(42,47,42,89,'muted',1.6,true),span(42,90,152,90,'muted'),
    txt(99,114,gap),txt(91,16,fast+' km/h','cyan'),txt(234,114,slow+' km/h','amber'));
  routes.sailing={
    name:'Sailing',
    brief:'Launch two model sailboats on a quiet lake. Follow the current, compare zigzag legs and close a head start.',
    goal:'Use rates to measure the progress of a boat over a course.',
    lessons:[
      lesson('Sail on calm water',
        'Speed tells how far the boat travels each hour. Multiply speed by time to get distance. Divide distance by speed for time, or by time for speed.',
        'In calm water a model boat sails at 6 km/h for 3 h. It covers 6 × 3 = 18 km.',
        (int,j)=>{
          const v=int(4,14),t=int(4,16),d=v*t;
          const view=(speed,time,distance)=>model('boat','Calm crossing','The arrow points in the direction of travel.',[speed+' km/h',time+' h',distance+' km']);
          if(!j)return ask(`A sailboat moves at ${v} km/h for ${t} hours on calm water. How far does it travel?`,
            'Distance (km)',d,`Count ${v} km for every hour. ${v} × ${t}`,view(v,t,'?'));
          if(j===1)return ask(`A model boat sails ${d} km in calm water at ${v} km/h. How many hours does the crossing take?`,
            'Time (h)',t,`Divide the distance by its hourly speed. ${d} ÷ ${v}`,view(v,'?',d));
          const pause=int(1,4);
          return ask(`A boat crosses ${d} km of calm water in ${t+pause} hours, including a stop of ${pause} hour${pause===1?'':'s'}. Find its speed while sailing.`,
            'Speed (km/h)',v,`Subtract the stop to get ${t} hours of sailing. ${d} ÷ ${t}`,view('?',t+pause,d));
        },'The boat moves at a constant speed whenever it sails.'),
      lesson('Combine boat and current',
        'The boat’s speed through water and the water’s speed over the ground combine. Add them in the same direction and subtract when opposed. Use the resulting ground speed for distance.',
        'A boat moves at 9 km/h through water. A current of 2 km/h gives 11 km/h with it and 7 km/h against it.',
        (int,j)=>{
          const c=int(1,5),v=int(7,20),t=int(2,8);
          const view=(speed,dir,label)=>model('boat','Motion in moving water','The blue arrow shows the current.',[speed+' km/h',c+' km/h',label,dir]);
          if(!j)return ask(`A boat sails at ${v} km/h through the water. A ${c} km/h current runs the same way. Find the speed over the ground.`,
            'Speed (km/h)',v+c,`The current helps the boat. ${v} + ${c}`,view(v,1,'? over ground'));
          if(j===1)return ask(`A boat sails at ${v} km/h through water against a current of ${c} km/h. How many kilometers does it cover over the ground in ${t} hours?`,
            'Distance (km)',(v-c)*t,`The current reduces ground speed to ${v-c} km/h. ${v-c} × ${t}`,view(v,-1,t+' h'));
          return ask(`The boat travels ${(v-c)*t} km over the ground in ${t} hours against a ${c} km/h current. Find its speed through the water.`,
            'Speed (km/h)',v,`Ground speed is ${(v-c)*t} ÷ ${t} = ${v-c} km/h. Restore the current. ${v-c} + ${c}`,
            view('?',-1,(v-c)*t+' km'));
        },'Assume a straight course with constant speeds.'),
      lesson('Read speed in knots',
        'A knot means one nautical mile per hour. Change minutes to hours by dividing by sixty. Use the fraction of an hour even when the trip lasts less than an hour.',
        'At 12 knots for 20 minutes the model sails for a third of an hour. The distance is 12 ÷ 3 = 4 nautical miles.',
        (int,j)=>{
          const v=int(3,17),mins=15*int(1,7),m=int(2,14)*5;
          const view=(knots,minutes,distance)=>flow('Relate nautical miles to the fraction of an hour.',['Knots',knots],['Minutes',minutes],['Nautical mi',distance]);
          if(!j)return ask(`A model sails at ${v} knots for ${mins} minutes. How many nautical miles does it cover?`,
            'Nautical miles',v*mins/60,`Use ${mins} ÷ 60 of an hour. ${v} × ${mins} ÷ 60`,view(v,mins,'?'));
          if(j===1)return ask(`A boat travels ${v*mins/60} nautical miles in ${mins} minutes. Find its speed in knots.`,
            'Knots',v,`Scale the distance to a whole hour. ${v*mins/60} × 60 ÷ ${mins}`,view('?',mins,v*mins/60));
          const rate=6*int(1,3),wait=int(3,23),length=m*rate/60;
          return ask(`Sail ${length} nautical miles at ${rate} knots, then wait ${wait} minutes. How many minutes does the entire trip take?`,
            'Minutes',m+wait,`Sailing takes ${length} × 60 ÷ ${rate} = ${m} minutes. ${m} + ${wait}`,view(rate,'?',length));
        },'In this model one knot gives one nautical mile per hour. There are 60 minutes per hour.'),
      lesson('Measure forward progress',
        'Each diagonal leg of a zigzag gives less forward progress than its full length. Multiply the length by the forward fraction. Add only the forward parts to measure progress along the course.',
        'A 50 m leg adds 60% of its length forward. Four such legs advance 4 × 30 = 120 m along the course.',
        (int,j)=>{
          const leg=int(3,19)*10,p=10*int(3,9),gain=leg*p/100,n=int(3,17);
          if(!j)return ask(`A diagonal leg measures ${leg} m. Its forward part is ${p}% of that length. Find the forward progress.`,
            'Forward (m)',gain,`Multiply by the forward share. ${leg} × ${p} ÷ 100`,zig(leg+' m leg','? m',p+'% forward'));
          if(j===1)return ask(`A boat makes ${n} zigzag legs of ${leg} m each. Each adds ${p}% of its length forward. What is the total forward progress?`,
            'Forward (m)',gain*n,`Every leg gains ${gain} m. ${n} × ${gain}`,zig(leg+' m leg',p+'% forward',n+' legs'));
          return ask(`The finish line is ${gain*n} m ahead. Each ${leg} m leg adds ${p}% of its length forward. How many meters does the boat actually sail to reach it?`,
            'Sailed (m)',leg*n,`At ${gain} m forward per leg the boat needs ${n} legs. ${n} × ${leg}`,
            zig(leg+' m leg',p+'% forward',gain*n+' m ahead'));
        },'All legs have the same forward fraction.'),
      lesson('Count the turns',
        'A sequence of legs has one fewer turn than legs. Count the moving time on every leg and the pause between neighboring legs. There is no turn after finishing.',
        'With 5 legs of 30 s and 4 s per turn, the time is 5 × 30 + 4 × 4 = 166 s.',
        (int,j)=>{
          const n=int(3,16),t=int(14,55),w=int(2,14),total=n*t+(n-1)*w;
          if(!j)return ask(`A course has ${n} legs and each turn costs ${w} seconds. How many seconds are spent turning?`,
            'Turns (s)',(n-1)*w,`Count ${n-1} joins between legs. ${n-1} × ${w}`,delays(n,'equal legs',w+' s per turn'));
          if(j===1)return ask(`Sail ${n} legs of ${t} seconds each. Every turn takes ${w} extra seconds. Find the total time.`,
            'Time (s)',total,`There are ${n-1} turns. ${n} × ${t} + ${n-1} × ${w}`,delays(n,t+' s each',w+' s per turn'));
          return ask(`A course of ${n} legs takes ${total} seconds in all. Each leg needs ${t} seconds of sailing. How many seconds does each equal turn take?`,
            'Per turn (s)',w,`Subtract sailing time, then share the delay over ${n-1} turns. (${total} − ${n} × ${t}) ÷ ${n-1}`,
            delays(n,t+' s each','? s per turn'));
        },'Make one turn between consecutive legs, with none at the start or finish.'),
      lesson('Catch the leader',
        'Count the leader’s head start in distance. Each hour the faster boat gains the difference in speeds. Divide the head start by this gain to find the time since the second boat left.',
        'One boat is 15 km ahead. Racing at 11 km/h against 6 km/h, the faster boat gains 5 km every hour and catches up in 3 hours.',
        (int,j)=>{
          const t=int(2,12),gap=int(2,8),slow=int(3,14),fast=slow+gap;
          if(!j)return ask(`A boat ahead sails at ${slow} km/h. The boat behind sails at ${fast} km/h. How many kilometers does the faster boat gain in ${t} hours?`,
            'Gain (km)',gap*t,`The gap shrinks by ${gap} km each hour. ${gap} × ${t}`,chase(slow,fast,'find gain'));
          if(j===1)return ask(`A boat ${gap*t} km ahead sails at ${slow} km/h. The chasing boat sails at ${fast} km/h. How many hours until they meet?`,
            'Time (h)',t,`Use relative speed. ${gap*t} ÷ (${fast} − ${slow})`,chase(slow,fast,gap*t+' km'));
          const speed=int(2,6)*gap,wait=int(2,7),hours=speed*wait/gap;
          return ask(`A boat leaves at ${speed} km/h. Another leaves the same spot ${wait} hours later at ${speed+gap} km/h. How many hours after the first departure do they meet?`,
            'Hours from start',wait+hours,`The lead is ${speed*wait} km. Catching up takes ${speed*wait} ÷ ${gap} = ${hours} hours. Include the head start. ${wait} + ${hours}`,
            chase(speed,speed+gap,wait+' h earlier'));
        },'Both boats maintain their speeds in the same direction.')
    ]
  };

  /* Rail · a tabletop line from the depot to the observatory */
  parts.train=(s,scene,length,second,third,cars)=>{
    for(const y of [-.35,.35])edge(s,[-3.6,y,-.43],[3.6,y,-.43],'ivory',1.6);
    for(let i=0;i<18;i++){
      const x=i*.4-3.4;edge(s,[x,-.57,-.44],[x,.57,-.44],'slate',2.5);
    }
    const start=-3.45,count=cars?cars+1:3,step=scene==='cars'?6.94/count:1.16;
    for(let i=0;i<count;i++){
      const x=start+i*step,b=x+.89*step;
      slab(s,[x,-.44,-.24],[b,.44,.37],i===count-1?'amber':'teal');
      slab(s,[x+.05*step,-.45,.03],[b-.05*step,.45,.23],'blue');
      if(i===count-1)slab(s,[x+.1*step,-.44,.38],[b-.23*step,.44,.62],'amber');
      for(const p of [x+.15*step,b-.15*step])for(const y of [-.35,.35])s.point([p,y,-.32],{size:min(3,step*3),color:s.colors.text});
      if(i<count-1)edge(s,[b,0,-.06],[x+step,0,-.06],'amber',3);
    }
    if(scene==='post'){
      edge(s,[.19,-.74,-.52],[.19,-.74,1.16],'ivory',3);
      slab(s,[-.03,-.84,.7],[.41,-.64,1.2],'pink');
      push(s,[.57,0,.03],[3.16,0,.03]);
    }
    if(scene==='tunnel'){
      for(const sign of [-1,1])slab(s,[.18,sign*.85-.11,-.59],[3.46,sign*.85+.11,.98],'slate',.62);
      slab(s,[.18,-.96,.98],[3.46,.96,1.12],'slate',.82);
      push(s,[.26,0,0],[3.22,0,0]);
    }
    note(s,[-2,0,1.33],length,'cyan');note(s,[1.39,0,1.43],second,'amber');note(s,[.1,-.68,-1.31],third);
  };
  const train=(scene,label,other,caption,cars)=>model('train','Miniature railway',
    {cars:'A short coupling separates neighboring bodies.',post:'The tail has to reach the post.',tunnel:'Compare the train on the left with the tunnel on the right.'}[scene],
    [scene,label,other,caption,cars],.32,-1.27,4.75);
  const timetable=(n,runs,waits,total)=>sheet('Interior stations add waiting time between runs.',
    line(22,67,302,67,'cyan',4),seq(n+1,i=>disc(22+280*i/n,67,7,i&&i<n?'amber':'cyan',.94)),
    txt(82,107,runs,'cyan'),txt(241,107,waits,'amber'),txt(162,23,total));
  const headway=(n,w,total)=>sheet('The initial departure starts the first interval.',
    n==='?'?[line(34,44,34,84,'cyan',3),line(100,44,100,84,'cyan',3),span(42,64,92,64,'amber'),
      line(107,64,286,64,'muted',2,true)]:
      seq(n,i=>[line(34+i*256/(n-1),47,34+i*256/(n-1),79,'cyan',2.4),
        i<n-1?line(36+i*256/(n-1),63,32+(i+1)*256/(n-1),63,'amber',2):[]]),
    txt(90,108,n+' departures','cyan'),txt(162,14,total),txt(239,108,w,'amber'));
  const fleet=(loop,gap,goal)=>sheet('A train can take another departure as soon as its loop ends.',
    seq(42,i=>line(108+76*cos(i*TAU/42),63+40*sin(i*TAU/42),108+76*cos((i+1)*TAU/42),63+40*sin((i+1)*TAU/42),'cyan',3)),
    arrow(79,100,108,104),rect(98,16,20,12,'amber',.82),txt(108,66,loop,'cyan'),
    txt(249,93,'Interval','amber'),txt(249,69,gap,'amber'),txt(249,32,goal));
  routes.rail={
    name:'Rail',
    brief:'A model railway winds around the planetarium. Assemble a train, time its passage and keep departures evenly spaced.',
    goal:'Relate train lengths and service intervals to a working timetable.',
    lessons:[
      lesson('Join the cars',
        'Count the locomotive, every car and the gaps between adjacent bodies. With one locomotive, each new car adds one gap as well as its own length.',
        'A 12 cm locomotive and 4 cars of 9 cm have 4 gaps of 1 cm each. The total is 12 + 4 × (9 + 1) = 52 cm.',
        (int,j)=>{
          const engine=int(11,22),cars=int(3,15),length=int(7,19),gap=int(1,3),total=engine+cars*(length+gap);
          const view=(count,total)=>train('cars',count+' cars',engine+' cm engine',total,count);
          if(!j)return ask(`Join a ${engine} cm locomotive to ${cars} cars of ${length} cm each. Ignore the gaps. Find the combined body length.`,
            'Length (cm)',engine+cars*length,`Count the locomotive just once. ${engine} + ${cars} × ${length}`,view(cars,'? cm'));
          if(j===1)return ask(`Attach ${cars} cars of ${length} cm to one ${engine} cm locomotive. Each coupling leaves a ${gap} cm gap. How long is the train?`,
            'Length (cm)',total,`One gap per added car. ${engine} + ${cars} × (${length} + ${gap})`,view(cars,gap+' cm gap'));
          return ask(`A train measures ${total} cm including a ${engine} cm locomotive. Every car measures ${length} cm and adds a ${gap} cm coupling gap. How many cars follow the locomotive?`,
            'Cars',cars,`Remove the engine and group the rest by car and gap. (${total} − ${engine}) ÷ (${length} + ${gap})`,table('Subtract the locomotive before counting cars with their gaps.', ['Total','Engine','Car','Gap'],[total+' cm',engine+' cm',length+' cm',gap+' cm']));
        },'The locomotive is at one end. There is one coupling between adjacent bodies.'),
      lesson('Pass the post',
        'Start timing when the nose reaches the post. Stop when the tail reaches the same post. The entire train has traveled exactly its own length during this time.',
        'A train 84 cm long moving at 12 cm/s takes 84 ÷ 12 = 7 seconds to pass a fixed post.',
        (int,j)=>{
          const v=int(6,24),t=int(3,16),length=v*t,delay=int(2,11);
          const view=(l,rate,duration)=>train('post',l+' cm',rate+' cm/s',duration);
          if(!j)return ask(`A ${length} cm train moves at ${v} cm/s. How many seconds does it take to pass a post?`,
            'Time (s)',t,`The tail travels one train length. ${length} ÷ ${v}`,view(length,v,'? s'));
          if(j===1)return ask(`A model passes a post in ${t} seconds at ${v} cm/s. Find the length of the train.`,
            'Length (cm)',length,`The distance moved equals its length. ${v} × ${t}`,view('?',v,t+' s'));
          return ask(`The clock starts with the nose ${delay*v} cm before the post. The train is ${length} cm long. Its tail passes at ${t+delay} seconds. Find the steady speed.`,
            'Speed (cm/s)',v,`Add the approach and the train length. (${delay*v} + ${length}) ÷ ${t+delay}`,view(length,'?',t+delay+' s'));
        },'Measure the pass from nose to tail unless an earlier start is stated. Assume steady motion.'),
      lesson('Clear a tunnel',
        'When the nose leaves a tunnel, the tail still has one train length left to go. Add the tunnel and train lengths before dividing by speed.',
        'A 70 cm train crosses a 90 cm tunnel at 10 cm/s. The nose travels 160 cm before the tail emerges, so the crossing takes 16 s.',
        (int,j)=>{
          const v=int(5,22),l=v*int(3,13),d=v*int(4,17),t=(l+d)/v;
          const view=(a,b,c)=>train('tunnel',a+' cm',b+' cm',c);
          if(!j)return ask(`A ${l} cm train enters a ${d} cm tunnel. How far does it move before the whole train is out?`,
            'Distance (cm)',l+d,`Count the tunnel and the train. ${d} + ${l}`,view(l,d,'? cm traveled'));
          if(j===1)return ask(`A ${l} cm train moves at ${v} cm/s through a ${d} cm tunnel. How many seconds does the complete crossing take?`,
            'Time (s)',t,`Divide the full travel distance by speed. (${d} + ${l}) ÷ ${v}`,view(l,d,v+' cm/s'));
          return ask(`A ${l} cm train takes ${t} seconds to clear a tunnel at ${v} cm/s. How long is the tunnel?`,
            'Tunnel (cm)',d,`It travels ${t*v} cm. Remove the train length. ${t*v} − ${l}`,view(l,'?',t+' s total'));
        },'Time from the nose entering to the tail leaving. Speed stays constant.'),
      lesson('Include station stops',
        'A route between consecutive stations has one running time. Each interior station adds a dwell, the time spent waiting. Start on departure and stop on arrival at the last station.',
        'Four runs of 6 minutes need three waits of 2 minutes. Journey time is 4 × 6 + 3 × 2 = 30 minutes.',
        (int,j)=>{
          const n=int(3,14),t=int(4,17),d=int(1,9),total=n*t+(n-1)*d;
          if(!j)return ask(`The train spends ${t*n} minutes moving. It stops at ${n-1} interior stations for ${d} minute${d===1?'':'s'} each. Find the journey time.`,
            'Minutes',total,`Add all the waits to the moving time. ${t*n} + ${n-1} × ${d}`,
            timetable(n,t*n+' min moving',n-1+' stops','? min total'));
          if(j===1)return ask(`A route serves ${n+1} stations including both ends. It takes ${t} minutes between neighbors and ${d} minute${d===1?'':'s'} at each interior stop. Find the total minutes.`,
            'Minutes',total,`Count ${n} runs and ${n-1} waits. ${n} × ${t} + ${n-1} × ${d}`,
            timetable(n,t+' min per run',d+' min dwell',n+1+' stations'));
          return ask(`A journey of ${n} equal runs lasts ${total} minutes. Each run takes ${t} minutes. How long is the equal wait between runs?`,
            'Wait (min)',d,`Subtract moving time and divide by the joins. (${total} − ${n} × ${t}) ÷ ${n-1}`,
            timetable(n,n+' runs','? min dwell',total+' min total'));
        },'Do not add a wait at the start or end.'),
      lesson('Space departures',
        'Count the intervals between departures. The first departure is already on the board at the start. Divide the elapsed time by the spacing and count that first departure too.',
        'A train departs every 6 minutes. In the first 24 minutes, including the first and last instants, there are 4 intervals and 5 departures.',
        (int,j)=>{
          const n=int(4,18),h=int(3,15),t=(n-1)*h,extra=int(1,h-1);
          if(!j)return ask(`Trains leave every ${h} minutes. How many minutes pass between the first and the last of ${n} departures?`,
            'Minutes',t,`Count one fewer interval than departures. (${n} − 1) × ${h}`,headway(n,h+' min','? min total'));
          if(j===1)return ask(`A line has ${n} regular departures over ${t} minutes from first to last. What is the gap in minutes?`,
            'Interval (min)',h,`Share the time among ${n-1} intervals. ${t} ÷ ${n-1}`,headway(n,'? min',t+' min total'));
          return ask(`A train leaves now and every ${h} minutes after that. How many departures occur from now through the next ${t+extra} minutes, including now?`,
            'Departures',n,`Only ${n-1} full intervals fit. Include the first departure. ${n-1} + 1`,headway('?',h+' min',t+extra+' min window'));
        }),
      lesson('Size a loop fleet',
        'A train is busy until its complete loop ends. Divide loop time by the scheduled gap and round up. A train arriving exactly on a departure time may leave again immediately.',
        'For a 31 minute loop and 6 minute gaps, five trains cover only 30 minutes. A sixth train keeps the departures on time.',
        (int,j)=>{
          const n=int(3,16),gap=int(3,12),slack=int(1,gap-1),loop=n*gap-slack;
          if(!j)return ask(`A loop takes ${n*gap} minutes. We need a departure every ${gap} minutes. How many trains are needed at minimum?`,
            'Trains',n,`The first train returns exactly on a departure. ${n*gap} ÷ ${gap}`,fleet(n*gap+' min',gap+' min','? trains'));
          if(j===1)return ask(`A loop takes ${loop} minutes. Departures run every ${gap} minutes. Find the smallest fleet that can keep this up.`,
            'Trains',n,`With ${n-1} trains the first would be needed after only ${(n-1)*gap} minutes. Round up. ${n-1} + 1`,fleet(loop+' min',gap+' min','? trains'));
          const pad=int(2,18);
          return ask(`The line uses ${n} trains in strict rotation. Departures are ${gap+pad} minutes apart. A loop takes ${loop} minutes. How many minutes can each train wait before its next departure?`,
            'Wait (min)',n*pad+slack,`A train repeats every ${n*(gap+pad)} minutes. Subtract the loop time. ${n*(gap+pad)} − ${loop}`,fleet(loop+' min',gap+pad+' min',n+' trains'));
        },'Use an ideal model with one departure point and no extra delays.')
    ]
  };

  /* Cities · a district on the town planning table */
  parts.lot=(s,ratio,floors,lot,footprint,caption)=>{
    const dx=2.85*Math.sqrt(ratio),dy=1.85*Math.sqrt(ratio),bottom=-1.1;
    slab(s,[-2.96,-1.97,bottom-.17],[2.96,1.97,bottom],'sage');
    for(let i=0;i<floors;i++){
      const z=bottom+.17+1.88*i/floors;
      slab(s,[-dx,-dy,z],[dx,dy,z+.99/floors],i===0?'amber':'teal');
    }
    note(s,[-2.3,-1.84,bottom+.29],lot,'ivory');note(s,[2.25,.3,.04],footprint,'amber');
    note(s,[-.6,.24,1.59],caption);
  };
  parts.streets=(s,h,v,hLabel,vLabel,goal)=>{
    const x=j=>-3+(j+.5)*6/v,y=i=>-2+(i+.5)*4/h,r=.15;
    // Split the pavement exactly at every junction. The engine sorts by face
    // centers, so one large plate underneath could hide individual streets.
    for(let i=0;i<h;i++){
      for(let j=0;j<=v;j++){
        slab(s,[j===0?-3:x(j-1)+r,y(i)-r,-.32],[j===v?3:x(j)-r,y(i)+r,-.16],'teal');
        if(j<v)slab(s,[x(j)-r,y(i)-r,-.32],[x(j)+r,y(i)+r,-.13],'amber');
      }
    }
    for(let j=0;j<v;j++)for(let i=0;i<=h;i++){
      slab(s,[x(j)-r,i===0?-2:y(i-1)+r,-.32],[x(j)+r,i===h?2:y(i)-r,-.16],'blue');
    }
    note(s,[-2.45,.24,1.25],hLabel,'cyan');note(s,[2.02,.56,1.2],vLabel);note(s,[0,-2.46,-.46],goal,'amber');
  };
  const green=(residents,share,target)=>sheet('Parks provide open space for both neighborhoods.',
    rect(15,37,95,62,'cyan'),rect(214,37,95,62,'violet'),rect(128,37,68,62,'lime',.28),
    seq(3,i=>[line(143+i*18,55,143+i*18,75,'amber',3),disc(143+i*18,75,8,'lime',.52)]),
    txt(62,68,'North'),txt(261,68,'South'),txt(162,117,residents),txt(79,16,share,'lime'),txt(240,16,target,'amber'));
  routes.cities={
    name:'Cities',
    brief:'Build a tiny district above the harbor. Measure the land below the towers and trace the streets and parks between them.',
    goal:'Compare designs by land use, floor space and the number of people served.',
    lessons:[
      lesson('Cover a lot',
        'The footprint is the area covered when looking straight down. Divide that area by the whole lot and multiply by one hundred to get coverage as a percentage.',
        'A 120 m² footprint on a 400 m² lot covers 120 ÷ 400 × 100 = 30%. The remaining 280 m² is open.',
        (int,j)=>{
          const lot=int(4,23)*100,p=5*int(3,17),a=lot*p/100,other=int(1,lot/100)*5;
          const view=(base,goal)=>model('lot','The building footprint','Compare the gold footprint with the green lot.',[p/100,1,lot+' m² lot',base+' m²',goal],.89);
          if(!j)return ask(`A building covers ${a} m² of a ${lot} m² lot. What percentage of the lot is covered?`,
            'Coverage (%)',p,`Compare the footprint with the lot. ${a} ÷ ${lot} × 100`,view(a,'?% covered'));
          if(j===1)return ask(`A building covers ${p}% of a ${lot} m² lot. How much ground is under this building?`,
            'Footprint (m²)',a,`Take the covered fraction of the lot. ${p} × ${lot} ÷ 100`,view('?',p+'% covered'));
          return ask(`A building covers ${p}% of a ${lot} m² lot. A separate shed covers ${other} m². How many square meters are left open?`,
            'Open (m²)',lot-a-other,`The main footprint is ${a} m². Remove both footprints. ${lot} − ${a} − ${other}`,
            view('?',p+'% building'));
        },'The footprint counts once, regardless of the number of floors.'),
      lesson('Stack the floors',
        'Each floor plate adds its area to the indoor total. Divide total floor area by lot area for the floor area ratio. The ratio can exceed one because floors stack.',
        'A tower with 6 floors of 200 m² provides 1200 m² on a 500 m² lot. The floor area ratio is 1200 ÷ 500 = 2.4.',
        (int,j)=>{
          const lot=int(4,24)*100,r=pick(int,[20,25,30,40,50,60,75]),n=int(3,13),a=lot*r/100,ratio=n*r/100;
          const view=(site,count)=>model('lot','Stacked floor plates','Each horizontal plate adds indoor area.',[r/100,count||4,site,a+' m² each',count?count+' floors':'? floors'],.38,-1.13);
          if(!j)return ask(`A building has ${n} floors of ${a} m² each. Find the combined indoor area.`,
            'Total (m²)',n*a,`Add equal plates by multiplying. ${n} × ${a}`,view('lot',n));
          if(j===1)return ask(`A tower has ${n} floors of ${a} m² each on a ${lot} m² lot. What is its floor area ratio?`,
            'Floor area ratio',ratio,`The indoor total is ${n*a} m². Compare it with the lot. ${n*a} ÷ ${lot}`,view(lot+' m² lot',n));
          return ask(`The design calls for a floor area ratio of ${ratio} on a ${lot} m² lot. How many floors of ${a} m² each give this ratio?`,
            'Floors',n,`The required indoor total is ${ratio} × ${lot} = ${n*a} m². ${n*a} ÷ ${a}`,
            table('The ratio compares the sum of all floors with the entire lot.',['Ratio','Lot','Floor','Count'],[ratio,lot+' m²',a+' m²','?']));
        },'Every floor has the same area. Give the ratio as a number.'),
      lesson('Combine districts',
        'Population density is the number of residents per square unit of land. To combine districts of different sizes, add both populations and divide by the combined area.',
        'A district of 2 km² has 300 residents. Another has 500 in 3 km². Together they have 800 ÷ 5 = 160 residents per km².',
        (int,j)=>{
          const a=int(2,11),b=int(3,10),p=int(10,80)*10,q=p+(a+b)*int(4,20),total=a*p+b*q;
          const view=(people,area,density)=>table('Each row represents one whole district.',['Residents','Area','Per km²'],[people,area+' km²',density]);
          if(!j)return ask(`A district has ${a*p} residents across ${a} km². Find its population density per square kilometer.`,
            'People per km²',p,`Divide residents by area. ${a*p} ÷ ${a}`,view(a*p,a,'?'));
          if(j===1)return ask(`A district of ${a} km² averages ${p} residents per square kilometer. How many people live there?`,
            'Residents',p*a,`Multiply density by land area. ${p} × ${a}`,view('?',a,p));
          return ask(`North has ${a*p} people in ${a} km². South has ${b*q} people in ${b} km². Find the density per square kilometer for both districts together.`,
            'People per km²',total/(a+b),`Add people and areas separately. ${total} ÷ ${a+b}`,
            table('Combine the two population counts and the two land areas.',['District','People','Area'],['North',a*p,a+' km²'],['South',b*q,b+' km²']));
        }),
      lesson('Count the crossings once',
        'A street strip covers length times width. When strips cross at right angles, the crossing is counted twice. Subtract one width times the other at each crossing.',
        'Two perpendicular streets each 40 m by 5 m cover 200 + 200 − 25 = 375 m². They share a 5 m square.',
        (int,j)=>{
          const h=int(2,5),v=int(2,7),w=int(3,10),x=10*int(9,24),y=10*int(7,19);
          const view=(rows,cols,goal)=>model('streets','Paving a street grid','Gold squares mark the shared pavement.',[rows,cols,rows+' across',cols+' upright',goal],.88);
          if(!j)return ask(`The map shows ${h} horizontal streets and ${v} vertical streets. How many intersections do they make?`,
            'Crossings',h*v,`Every horizontal street meets every vertical one. ${h} × ${v}`,view(h,v,'? crossings'));
          if(j===1)return ask(`A ${x} m street crosses a ${y} m street at right angles. Both are ${w} m wide. What is their total paved area in square meters?`,
            'Paving (m²)',(x+y)*w-w*w,`Remove the common square once. (${x} + ${y}) × ${w} − ${w} × ${w}`,view(1,1,w+' m wide'));
          return ask(`There are ${h} horizontal streets of ${x} m each and ${v} vertical streets of ${y} m each. Every street is ${w} m wide. Find the total paved area.`,
            'Paving (m²)',(h*x+v*y)*w-h*v*w*w,`All strips add to ${(h*x+v*y)*w} m². Subtract ${h*v} crossings. ${(h*x+v*y)*w} − ${h*v} × ${w*w}`,view(h,v,w+' m wide'));
        },'Every horizontal street crosses each vertical street once at a right angle. Parallel streets do not overlap.'),
      lesson('Read a travel diary',
        'Each trip belongs to one category. Its category’s share is that count divided by the total. For a percentage, multiply the fraction by one hundred.',
        'A diary lists 30 walks in 120 trips. Walking accounts for 30 ÷ 120 × 100 = 25% of all trips.',
        (int,j)=>{
          const total=int(3,28)*100,p=int(11,46),q=int(13,37),walk=total*p/100,bike=total*q/100;
          const view=(left,right)=>strip('Each trip has one main mode of travel.',walk,total-walk,left,right,total+' trips in all');
          if(!j)return ask(`The diary records ${walk} walks among ${total} trips. What percentage were walks?`,
            'Walks (%)',p,`Compare walks with all trips. ${walk} ÷ ${total} × 100`,view(walk+' walks','other trips'));
          if(j===1)return ask(`Of ${total} trips, ${p}% were walks. How many trips used another mode?`,
            'Other trips',total-walk,`Subtract ${walk} walks from all trips. ${total} − ${walk}`,view(p+'% walks','? other'));
          return ask(`A diary lists ${walk} walks, ${bike} bicycle trips and ${total-bike-walk} rail trips. What percentage of all trips were by foot or bicycle?`,
            'Walk or bike (%)',p+q,`There are ${total} trips and ${walk+bike} use foot or bicycle. ${walk+bike} ÷ ${total} × 100`,
            table('The diary has exactly three travel categories.',['On foot','Bicycle','Rail'],[walk,bike,total-walk-bike]));
        }),
      lesson('Plan shared park space',
        'A park shared by two neighborhoods serves the combined population. Multiply residents by the area requested per person. Subtract existing green space to find the extra area needed.',
        'North and South have 200 people together. They request 6 m² each. With 900 m² already open, they need 1200 − 900 = 300 m² more.',
        (int,j)=>{
          const a=int(6,29)*10,b=int(5,36)*10,k=int(4,18),area=(a+b)*k,extra=int(1,a/10)*10;
          const view=(total,each)=>green(a+' + '+b+' residents',each,total);
          if(!j)return ask(`North has ${a} residents and South has ${b}. A shared park should provide ${k} m² per person. How large should it be?`,
            'Park (m²)',area,`Count all residents. (${a} + ${b}) × ${k}`,view('? m²',k+' m² each'));
          if(j===1)return ask(`A ${area} m² park serves neighborhoods of ${a} and ${b} residents. How many square meters does each resident get on average?`,
            'Area each (m²)',k,`Divide by the combined population. ${area} ÷ (${a} + ${b})`,view(area+' m²','? m² each'));
          return ask(`North has ${a} people and South has ${b}. They want ${k} m² of park per person. They already share ${area-extra} m². How much extra parkland is needed?`,
            'Extra (m²)',extra,`The target is ${area} m². Subtract the existing space. ${area} − ${area-extra}`,
            view('? m² extra',k+' m² each'));
        })
    ]
  };

  /* Ground surveying · footprints, benchmarks and contours */
  const paces=(length,count,target)=>sheet('Equal paces turn a measured strip into a personal scale.',
    seq(8,i=>[disc(29+38*i,62+(i%2?9:-9),4,'cyan',.66),disc(37+38*i,62+(i%2?9:-9),6,'cyan',.48)]),
    span(18,94,306,94),txt(162,115,length+' m strip','cyan'),txt(80,18,count+' paces'),txt(234,18,target,'amber'));
  parts.staff=(s,a,b,aim)=>{
    for(const [x,height,color,reading] of [[-2.31,-1.5,'amber',a],[2.31,-.54,'cyan',b]]){
      slab(s,[x-1,-.94,-1.8],[x+1,.94,height],color,.61);
      slab(s,[x-.08,-.08,height],[x+.08,.08,1.56],'ivory');
      for(let i=height+.19;i<1.56;i+=.19)edge(s,[x-.08,-.1,i],[x+.09,-.1,i],'slate',1.3);
      if(reading)note(s,[x+Math.sign(x)*.6,0,.23],reading+' m',color);
    }
    edge(s,[-2.6,0,1.23],[2.6,0,1.23],'lime',3);
    note(s,[0,0,1.77],aim);
  };
  const chain=(left,right,query)=>sheet('Read cumulative distance along the path, including its bends.',
    line(17,58,55,80),line(55,80,110,55),line(110,55,203,94),line(203,94,284,60),line(284,60,299,57),
    disc(55,80,6,'cyan',.84),disc(284,60,6,'amber',.84),txt(55,111,left+' m','cyan'),txt(274,92,right+' m','amber'),
    span(55,32,284,32,'muted'),txt(163,12,query));
  parts.hill=(s,lo,hi,dist,goal)=>{
    const x=2.8,y=1.34,z=1.08;
    for(const sign of [-1,1])face(s,[[-x,sign*y,-z],[x,sign*y,z],[x,sign*y,-z]],'slate');
    face(s,[[-x,-y,-z],[x,-y,z],[x,y,z],[-x,y,-z]],'sage',.81);
    face(s,[[x,-y,z],[x,y,z],[x,y,-z],[x,-y,-z]],'teal');
    for(let i=-3;i<=3;i++)edge(s,[x*i/4,-y,z*i/4+.03],[x*i/4,y,z*i/4+.03],'cyan',1.5);
    edge(s,[-x,-y,-z],[x,-y,-z],'amber',2);
    note(s,[-x,0,-z+.57],lo+' m');note(s,[x,0,z+.52],hi+' m');
    note(s,[.12,-y,-1.5],dist==='?'?'horizontal run':dist+' m run','amber');note(s,[-1.14,.34,1.36],goal,'cyan');
  };
  const surveyShape=(offsets,length,goal)=>{
    const step=228/(offsets.length-1),scale=62/max(...offsets),points=offsets.map((o,i)=>[48+i*step,34+scale*o]);
    return sheet('Each offset is perpendicular to the baseline.',
      poly([[48,34],...points,[276,34]],'cyan',.25),
      points.map(([x,y],i)=>[line(x,34,x,y,'amber',2),txt(x,y+18,offsets[i]+' m','amber')]),
      span(48,21,276,21,'muted'),txt(89,10,length,'cyan'),txt(233,10,goal));
  };
  routes.survey={
    name:'Surveying',
    brief:'Map a field beside the miniature railway. Start with your own pace, then read a level and trace boundaries on the ground.',
    goal:'Estimate distances, elevations and areas from a survey sketch.',
    lessons:[
      lesson('Calibrate a pace',
        'Divide the length of a measured strip by the number of paces. Multiplying this average by a new count gives an estimate. Keep the same unit throughout.',
        'Walking 30 m in 40 paces gives 0.75 m per pace. With that average, 60 paces cover about 45 m.',
        (int,j)=>{
          const cm=int(11,19)*5,n=int(4,14)*10,m=int(5,29)*5,d=cm*n/100,dx=cm*m/100;
          if(!j)return ask(`A ${d} m practice strip takes ${n} paces. Find the average length of one pace in meters.`,
            'Meters per pace',cm/100,`Share the measured length among the paces. ${d} ÷ ${n}`,paces(d,n,'? m per pace'));
          if(j===1)return ask(`You cover ${d} m in ${n} paces. Estimate the distance of a walk of ${m} paces in meters.`,
            'Distance (m)',dx,`Each pace averages ${cm/100} m. ${m} × ${cm/100}`,paces(d,n,m+' new paces'));
          return ask(`A strip of ${d} m takes ${n} paces. At the same average pace length, how many paces cover a field of length ${dx} m?`,
            'Paces',m,`Use the calibrated length of ${cm/100} m. ${dx} ÷ ${cm/100}`,paces(d,n,dx+' m field'));
        },'Assume the average pace stays constant in this model.'),
      lesson('Compare staff readings',
        'A level gives a horizontal sight line. Each upright staff measures upward from the ground. Ground elevation is sight height minus staff reading. A smaller reading indicates higher ground.',
        'The sight line is at 23 m. Readings of 3 m and 1 m put the ground at 20 m and 22 m, a rise of 2 m.',
        (int,j)=>{
          const sight=int(28,150),b=int(2,14),diff=int(2,22),a=b+diff;
          const view=(left,right,target)=>model('staff','Two vertical staffs','The green sight line is horizontal.',[left,right,target],.28,-1.29,4.59);
          if(!j)return ask(`A level’s sight line is ${sight} m above zero. The staff reads ${a/10} m. Find the ground elevation there.`,
            'Elevation (m)',(10*sight-a)/10,`Measure downward from the sight. ${sight} − ${a/10}`,view(a/10,null,sight+' m sight'));
          if(j===1)return ask(`The same horizontal sight gives a first reading of ${a/10} m and a second of ${b/10} m. How much higher is the second point?`,
            'Rise (m)',diff/10,`Subtract the smaller reading from the larger. ${a/10} − ${b/10}`,view(a/10,b/10,'? m rise'));
          return ask(`A benchmark has elevation ${sight} m. The staff reads ${a/10} m there and ${b/10} m on the next mark. Find the next elevation.`,
            'Elevation (m)',(10*sight+diff)/10,`Find the sight height, then subtract the next reading. ${sight} + ${a/10} − ${b/10}`,
            view(a/10,b/10,sight+' m start'));
        }),
      lesson('Measure along a route',
        'A station mark records cumulative distance along the route from its start. Subtract an earlier mark from a later one to measure the stretch, including any bends.',
        'Marks at 150 m and 390 m enclose 390 − 150 = 240 m of trail. The halfway mark is at 270 m.',
        (int,j)=>{
          const at=10*int(4,64),length=10*int(6,48),end=at+length;
          if(!j)return ask(`A trail reaches marks ${at} m and ${end} m in order. How long is the trail between these marks?`,
            'Length (m)',length,`Subtract the earlier mark. ${end} − ${at}`,chain(at,end,'? m of trail'));
          if(j===1)return ask(`From the ${at} m station, follow the increasing marks for ${length} m. Which station mark do you reach?`,
            'Mark (m)',end,`Add the distance walked to the starting mark. ${at} + ${length}`,chain(at,'?',length+' m of trail'));
          return ask(`A rest spot lies halfway along the path between marks ${at} m and ${end} m. Find its station mark.`,
            'Mark (m)',at+length/2,`The stretch is ${length} m long. Add half to the first mark. ${at} + ${length/2}`,chain(at,end,'? midpoint mark'));
        }),
      lesson('Place a contour',
        'A contour joins points at a single elevation. On a uniform slope, the fraction of the rise matches the fraction of the horizontal run. Measure from the lower end.',
        'A slope rises from 30 m to 50 m over a 100 m run. Elevation 35 m is one quarter of the rise, so its contour lies 25 m from the low end.',
        (int,j)=>{
          const lo=int(4,28)*5,h=int(3,12)*5,hi=lo+h,k=int(1,h-1),grade=int(3,15),run=h*grade;
          const view=(rise,whole,target)=>model('hill','Parallel contours','Each contour follows one elevation across the slope.',[lo,rise,whole,target],.38,-1.1,4.54);
          if(!j)return ask(`A uniform slope rises from ${lo} m to ${hi} m. What is its elevation halfway along the horizontal run?`,
            'Elevation (m)',lo+h/2,`Add half of the ${h} m rise to the low end. ${lo} + ${h/2}`,view(hi,'?','halfway'));
          if(j===1)return ask(`Elevation increases from ${lo} m to ${hi} m over ${run} horizontal meters. How far from the low end is the ${lo+k} m contour?`,
            'Run (m)',k*grade,`Use ${k} m out of the ${h} m rise. ${run} × ${k} ÷ ${h}`,view(hi,run,lo+k+' m contour'));
          return ask(`The slope from ${lo} m to ${hi} m extends ${run} m horizontally. Find the elevation ${k*grade} horizontal meters from the low end.`,
            'Elevation (m)',lo+k,`The fractional run gives ${h} × ${k*grade} ÷ ${run} = ${k} m of rise. ${lo} + ${k}`,
            view(hi,run,k*grade+' m along'));
        },'The ground rises uniformly along this survey line.'),
      lesson('Measure a boundary strip',
        'Offsets are perpendicular distances from a baseline to the boundary. If the edge is straight, its strip is a trapezoid. Multiply the average of the two offsets by their spacing.',
        'Offsets of 6 m and 10 m have average width 8 m. At 15 m apart they enclose 8 × 15 = 120 m².',
        (int,j)=>{
          const a=int(3,23),b=a+int(2,22),d=int(5,35),area=(a+b)*d/2;
          const view=(distance,target)=>surveyShape([a,b],distance,target);
          if(!j)return ask(`Offsets from a baseline are ${a} m and ${b} m. Find the mean width of this strip.`,
            'Mean (m)',(a+b)/2,`Give both ends equal weight. (${a} + ${b}) ÷ 2`,view('baseline','? m mean'));
          if(j===1)return ask(`Two offsets of ${a} m and ${b} m are ${d} m apart along the baseline. What area lies under their straight boundary?`,
            'Area (m²)',area,`Multiply mean width by spacing. (${a} + ${b}) ÷ 2 × ${d}`,view(d+' m','? m²'));
          return ask(`Offsets of ${a} m and ${b} m enclose an area of ${area} m². Find their spacing along the baseline.`,
            'Spacing (m)',d,`Divide area by the average width. ${area} ÷ ${(a+b)/2}`,view('? m',area+' m²'));
        },'Both perpendicular offsets are on the same side of the baseline. Join their ends by a straight line.'),
      lesson('Join survey strips',
        'Calculate each trapezoid separately and add the areas. A shared interior offset belongs to two neighboring strips. With equal spacing, count that interior width twice before halving.',
        'Offsets of 3, 7 and 5 m at 10 m spacing form two strips. The areas are 50 and 60 m², making 110 m² in all.',
        (int,j)=>{
          const a=int(6,24),b=int(8,27),c=int(5,19),d=int(4,15),e=d+int(2,9),total=(a+2*b+c)*d/2;
          const view=spacing=>surveyShape([a,b,c],spacing,'? m² total');
          if(!j)return ask(`Three offsets are ${a}, ${b} and ${c} m in order. Stations are ${d} m apart. Find the area of the two strips together.`,
            'Area (m²)',total,`Count the interior offset twice. (${a} + 2 × ${b} + ${c}) × ${d} ÷ 2`,view(d+' m each'));
          if(j===1)return ask(`Offsets of ${a}, ${b} and ${c} m occur in order. The first spacing is ${d} m and the next ${e} m. Find the total area.`,
            'Area (m²)',((a+b)*d+(b+c)*e)/2,`The first strip is ${(a+b)*d/2} m². The next is ${(b+c)*e/2} m². ${(a+b)*d/2} + ${(b+c)*e/2}`,view(d+' m then '+e+' m'));
          return ask(`At ${d} m spacing, three offsets enclose ${total} m². The first is ${a} m and the last ${c} m. Find the middle offset.`,
            'Offset (m)',b,`Double the area and divide by spacing. Subtract the ends and halve. (${a+2*b+c} − ${a} − ${c}) ÷ 2`,
            table('The unknown width belongs to both strips.',['Start','Middle','End','Spacing'],[a+' m','? m',c+' m',d+' m']));
        },'Offsets are perpendicular to one straight baseline, all on the same side. Connect adjacent ends with straight edges.')
    ]
  };

  /* Logistics · loading the harbor warehouse */
  parts.crate=(s,w,d,h)=>{
    slab(s,[-2.45,-1.51,-1.46],[2.45,1.51,-1.32],'slate');
    for(const y of [-1.45,1.45])for(const x of [-2.38,2.38]){
      edge(s,[x,y,-1.32],[x,y,1.34],'ivory',2);
      edge(s,[x,y,1.34],[-x,y,1.34],'cyan',2);
      edge(s,[x,y,1.34],[x,-y,1.34],'cyan',2);
    }
    // One sample carton identifies the orientation, independent of capacity.
    slab(s,[-2.24,-1.29,-1.3],[-1.02,-.32,-.28],'amber');
    edge(s,[-1.64,-1.29,-.27],[-1.64,-.32,-.27],'ivory');
    note(s,[0,-1.72,-1.39],w+' cm wide','cyan');note(s,[-.8,1.66,1.7],d);note(s,[2.73,0,.37],h);
  };
  parts.rack=(s,slots,limit,mass)=>{
    for(let i=0;i<3;i++){
      const z=.89*i-1.32;
      slab(s,[-2.6,-1,z],[2.6,1,z+.12],'slate');
      for(let j=0;j<=i;j++){
        const x=.99*j-2.5;
        slab(s,[x,-.72,z+.15],[x+.87,.71,z+.79],'amber');
      }
    }
    for(const x of [-2.58,2.58])for(const y of [-.93,.93])edge(s,[x,y,-1.32],[x,y,1.25],'ivory',3);
    note(s,[-1.8,0,1.58],slots+' slots','cyan');note(s,[1.84,0,1.48],limit+' kg limit');note(s,[.24,-1.4,-1.29],mass+' kg each','amber');
  };
  const cartons=(units,per,goal)=>sheet('One open carton can hold the final group of units.',
    seq(4,i=>[rect(20+i*74,35,61,55,i===3?'amber':'cyan',i===3 ? .12 : .39),i===3?
        line(243,91,229,106,'amber'):line(50.5+i*74,35,50.5+i*74,90,'ink',1.6)]),
    txt(78,115,units+' units'),txt(226,115,per+' per carton','cyan'),txt(162,15,goal,'amber'));
  const stock=(start,add,sub,goal)=>flow('Read the inventory changes from left to right.',
    ['Start',start],['In','+ '+add],['Out','− '+sub],['End',goal]);
  const haul=(left,right,label)=>sheet('Each stretch is weighted by the cargo aboard for that stretch.',
    line(20,60,304,60,'muted',3),seq(3,i=>disc(20+142*i,60,8,'violet',.65)),
    arrow(36,60,147,60,'cyan',4),arrow(178,60,288,60,'amber',4),
    txt(88,99,left,'cyan'),txt(236,99,right,'amber'),txt(162,21,label));
  const kits=(a,r,b,t)=>table('Compare how many whole kits each part can support.',['Part','Stock','Per kit'],['Clips',a,r],['Pins',b,t]);
  routes.logistics={
    name:'Logistics',
    brief:'A new shipment just reached the dock. Fit cartons, track the stock ledger and send complete repair kits to the observatory.',
    goal:'Count usable space and supplies under more than one constraint.',
    lessons:[
      lesson('Fill a cargo bay',
        'Keep each carton lined up with the bay. Divide available length by carton length on each axis separately. Round each count down before multiplying. Spare strips can be too narrow for another carton.',
        'A 42 by 35 cm shelf holds 4 by 3 cartons with 10 cm square bases. Two layers make 4 × 3 × 2 = 24 cartons.',
        (int,j)=>{
          const size=int(4,15),w=size*int(4,15)+int(1,size-1),d=size*int(2,9)+int(1,size-1),h=size*int(2,7)+int(1,size-1);
          const x=floor(w/size),y=floor(d/size),z=floor(h/size);
          const view=(depth,height)=>model('crate','One sample carton in the bay','Keep each carton aligned with the bay edges.',[w,depth,height],.45,-1.03,4.35);
          if(!j)return ask(`A row is ${w} cm wide. Whole cartons are ${size} cm wide. What is the most that fit side by side?`,
            'Cartons',x,`Use ${x*size} cm and leave ${w-x*size} cm. Whole groups of ${size}`,view('one row',size+' cm boxes'));
          if(j===1)return ask(`A shelf is ${w} cm wide and ${d} cm deep. Each carton has a square base ${size} cm across. How many fit in one layer?`,
            'Cartons',x*y,`Fit ${x} along the width and ${y} in depth. ${x} × ${y}`,view(d+' cm deep','one layer'));
          return ask(`The bay measures ${w} by ${d} by ${h} cm. How many cubes of side ${size} cm fit in an aligned stack?`,
            'Cartons',x*y*z,`Round down separately on every axis. ${x} × ${y} × ${z}`,view(d+' cm deep',h+' cm high'));
        },'Use whole aligned cartons. No turning, overlap or overhang.'),
      lesson('Respect both limits',
        'The rack has a limited number of spaces and a total mass budget. Divide the budget by one box’s mass, dropping any remainder. Compare this with the space count and use the smaller number.',
        'A rack has 12 slots and a budget of 50 kg. At 6 kg per box only 8 fit the mass budget, leaving 4 slots unused.',
        (int,j)=>{
          const a=int(5,23),mass=int(3,15),more=int(2,14),b=a+more,first=int(0,1),slots=first?b:a,limit=(first?a:b)*mass+int(1,mass-1);
          const view=(count,maxkg)=>model('rack','Space and mass budgets','Both limits apply to every box on this rack.',[count,maxkg,mass],.35);
          if(!j)return ask(`A model rack has ${slots} slots and a ${limit} kg budget. Each box needs one slot and has a mass of ${mass} kg. Find the maximum box count.`,
            'Boxes',a,`The mass budget allows ${floor(limit/mass)} boxes. Compare with ${slots} slots. The smaller count`,view(slots,limit));
          const cap=a*mass+int(1,mass-1);
          if(j===1)return ask(`A carrier has ${b} slots and a ${cap} kg allowance. Boxes of ${mass} kg each take one slot. How many slots remain empty when as full as possible?`,
            'Slots left',more,`The allowance permits ${a} boxes. ${b} − ${a}`,view(b,cap));
          const maxMass=b*mass+int(1,mass-1);
          return ask(`A rack has ${a} slots and a ${maxMass} kg budget. Each ${mass} kg box needs one slot. How many kilograms of the budget remain after loading the maximum count?`,
            'Remaining (kg)',maxMass-a*mass,`All ${a} slots can be filled. Subtract their combined mass. ${maxMass} − ${a} × ${mass}`,view(a,maxMass));
        },'Use a simulated warehouse with identical boxes.'),
      lesson('Close the last carton',
        'Every unit must ship. Divide by carton capacity and round up if there is a remainder. The last carton can be partly empty. If the division is exact, no spare carton is required.',
        'With 47 units and space for 10 per carton, use 5 cartons. The last holds 7 units and has 3 spaces left.',
        (int,j)=>{
          const size=int(7,28),n=int(3,23),last=int(1,size-1),units=(n-1)*size+last,m=int(2,15),other=m*size-int(1,size-1);
          if(!j)return ask(`Pack ${units} units into cartons that hold at most ${size} units each. How many cartons are needed?`,
            'Cartons',n,`Fill ${n-1} cartons and place ${last} unit${last===1?'':'s'} in the last one. ${n-1} + 1`,cartons(units,size,'? cartons'));
          if(j===1)return ask(`Pack ${units} units at ${size} per carton. How many empty spaces remain in the last carton?`,
            'Empty spaces',size-last,`Use ${n} cartons. Subtract the shipment from their capacity. ${n} × ${size} − ${units}`,cartons(units,size,'? empty spaces'));
          return ask(`Two separate orders contain ${units} and ${other} units. Each carton holds ${size} units. Orders cannot share a carton. Find the minimum total cartons.`,
            'Cartons',n+m,`Round up each order on its own. ${n} + ${m}`,
            table('Every order uses its own last carton.',['Order A','Order B','Capacity'],[units,other,size]));
        },'Fill cartons in order, one at a time.'),
      lesson('Balance the ledger',
        'The stock at closing equals starting stock plus deliveries minus shipments. For a missing entry, undo the changes. Closing stock carries into the next shift.',
        'Start with 43 items. Receive 25 and send 18. The next shift opens with 43 + 25 − 18 = 50 items.',
        (int,j)=>{
          const start=int(30,120),add=int(15,78),sub=int(9,start),end=start+add-sub,a=int(8,34),b=int(1,end);
          if(!j)return ask(`The shelf starts with ${start} items. We receive ${add} and ship ${sub}. How many remain?`,
            'Items',end,`Deliveries add and shipments remove items. ${start} + ${add} − ${sub}`,stock(start,add,sub,'?'));
          if(j===1)return ask(`A shift receives ${add} items, ships ${sub} and ends with ${end}. How many were on hand when the shift began?`,
            'Start count',start,`Undo the shipment and delivery in reverse order. ${end} + ${sub} − ${add}`,stock('?',add,sub,end));
          return ask(`Start with ${start} items. The first shift receives ${add} and ships ${sub}. The second receives ${a} and ships ${b}. What is the final stock?`,
            'End count',end+a-b,`The first shift leaves ${end}. Carry that into the second. ${end} + ${a} − ${b}`,
            table('One closing balance becomes the next opening balance.',['Shift','Start','In','Out'],['Early',start,add,sub],['Late','?',a,b]));
        }),
      lesson('Measure freight carried',
        'One tonne transported one kilometer counts as one tonne-kilometer. Multiply the cargo mass by the distance for each part of the journey. Empty travel adds none.',
        'Carry 6 tonnes for 8 km, unload 2 tonnes and continue for 5 km. The total is 6 × 8 + 4 × 5 = 68 tonne-kilometers.',
        (int,j)=>{
          const m=int(4,27),a=int(6,38),b=int(3,26),drop=int(1,m-1);
          if(!j)return ask(`A cart carries ${m} tonnes for ${a} km. How many tonne-kilometers is that?`,
            'Tonne-km',m*a,`Multiply tonnes by kilometers. ${m} × ${a}`,haul(m+' tonnes','empty return',a+' km loaded'));
          if(j===1)return ask(`A carrier logs ${m*a} tonne-kilometers over ${a+b} km of travel. It returns empty for ${b} km. How many tonnes did it carry on the loaded leg?`,
            'Tonnes',m,`The loaded leg is ${a+b} − ${b} = ${a} km. Divide by that distance. ${m*a} ÷ ${a}`,haul('? tonnes',b+' km empty',a+b+' km total'));
          return ask(`Start with ${m} tonnes. Travel ${a} km and unload ${drop} tonne${drop===1?'':'s'}. Go another ${b} km with the rest. Find the total tonne-kilometers.`,
            'Tonne-km',m*a+(m-drop)*b,`The second leg carries ${m-drop} tonne${m-drop===1?'':'s'}. ${m} × ${a} + ${m-drop} × ${b}`,
            haul(a+' km',b+' km','unload '+drop+(drop===1?' tonne':' tonnes')));
        },'Count cargo only. Each leg has a constant cargo mass.'),
      lesson('Pack complete kits',
        'Every finished kit uses the same parts. Divide each stock count by that part’s requirement. Round down separately and use the smallest count. Check leftovers against that same number of kits.',
        'A kit needs 2 clips and 3 pins. With 17 clips and 18 pins we can make 8 kits by clips but only 6 by pins, leaving 5 clips.',
        (int,j)=>{
          const n=int(5,24),r=int(2,7),t=int(3,10),more=int(2,11),first=int(0,1);
          const a=(first?n:n+more)*r+int(1,r-1),b=(first?n+more:n)*t+int(1,t-1);
          if(!j)return ask(`Each kit uses ${r} clips and ${t} pins. We have ${a} clips and ${b} pins. How many complete kits can we make?`,
            'Kits',n,`Clips support ${floor(a/r)} kits and pins support ${floor(b/t)}. The smaller count`,kits(a,r,b,t));
          if(j===1)return ask(`A kit needs ${r} clips and ${t} pins. Stock is ${a} clips and ${b} pins. After making the maximum number of kits, how many clips remain?`,
            'Clips left',a-r*n,`At most ${n} kits can be finished. Subtract their clips. ${a} − ${r} × ${n}`,kits(a,r,b,t));
          const goal=n+more+int(2,9);
          return ask(`We need ${goal} kits using ${r} clips and ${t} pins each. Starting with ${a} clips and ${b} pins, how many individual parts in total are missing?`,
            'Parts missing',goal*(r+t)-a-b,`We lack ${goal*r-a} clips and ${goal*t-b} pins. ${goal*r-a} + ${goal*t-b}`,kits(a,r,b,t));
        })
    ]
  };
})(window);
