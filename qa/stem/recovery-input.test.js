/* Storage-related interruptions are independent of anything in the
   reader's real save. These stores live for one test invocation. */
'use strict';
const assert=require('node:assert/strict'),{P}=require('./statistics-load.cjs');
let value=null,limited=false;
const store={getItem:()=>value,setItem:(_k,v)=>{if(limited)throw new Error('Quota exceeded');value=v}};
const db=P.connect(store);
assert.ok(db.act({type:'visit',id:'cases'}));
const old=db.export();
limited=true;
assert.ok(db.act({type:'predict',id:'cases',value:'agree',edition:2,wording:2}));
assert.match(db.issue(),/memory/);
const pending=db.export();
assert.notEqual(old,pending);
assert.equal(old,value);
assert.ok(db.restore(pending));assert.match(db.issue(),/memory only/);
limited=false;
assert.ok(db.restore(pending));assert.equal(db.issue(),'');
assert.deepEqual(P.connect(store).state(),db.state());
limited=true;
assert.ok(db.restore(old));assert.match(db.issue(),/memory/);
limited=false;
const other=P.connect(store);
assert.ok(other.act({type:'region',value:'02'}));
const newer=value;
assert.equal(db.restore(pending),false);assert.equal(value,newer);assert.match(db.issue(),/Another tab/);
const blocked=P.connect();assert.ok(blocked.restore(old));assert.match(blocked.issue(),/memory only/);
assert.ok(!blocked.restore('{'));
const practice={i:0,edition:2,work:['2e0','30E-1','8.0','1e+1']};
assert.equal(StatConstruction.score('cumulative',practice),'correct');
for(const input of ['','1e','1e9999','1/0','Infinity','0x2','2x','2e2e3']){
 assert.equal(StatConstruction.score('cumulative',{...practice,work:[input,'3','8','10']}),'partial',input);
}
assert.equal(P.check(P.config('capital12',1),{claim:0,evidence:0,number:'6.67e-1'}),'correct');
console.log('PASS recoverable temporary quota, cold reload, conflict, memory-only recovery and scientific notation');
