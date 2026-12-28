(()=>{'use strict';
/* The realm pack loaded on this page (realms/<id>/pack.js) supplies the campaign's text, economy and features. */
const REALM=window.REALM, F=REALM.features, C=REALM.copy, M=REALM.mentor, realmId=REALM.saveId||REALM.id, store=window.VGSave;
window.VGRadio?.arrive?.(window.VGHacks?.worlds?.find(w=>w[3].includes(realmId))?.[0]);
document.title=REALM.pageTitle;document.querySelector('meta[name="description"]')?.setAttribute?.('content',REALM.description);
const quests=window.QUESTS||[], byId=new Map(quests.map(q=>[q.id,q]));
const chapters=window.CHAPTERS||[{index:0,name:'Campaign',blurb:'Every mission in order.',ids:quests.map(q=>q.id)}];
/* Practice missions (docs/PACK-FORMAT.md, "Practice missions"). A mission with a `parent` is extra practice for
   that learn mission's concept: it shares the parent's lesson, bench and review drill, unlocks when the parent is
   solved, and never blocks anything. chapters.js has already filled in what it inherits. A chapter is complete
   when its learn missions (chapter.ids) are solved, and mastered when its practice missions are solved as well. */
const learnQuests=quests.filter(q=>!q.parent), practicePlanned=!!REALM.practice||learnQuests.length<quests.length;
const practiceBy=new Map();for(const q of quests)if(q.parent){if(!practiceBy.has(q.parent))practiceBy.set(q.parent,[]);practiceBy.get(q.parent).push(q)}
const practiceOf=id=>practiceBy.get(id)||[], conceptOf=q=>q.parent&&byId.get(q.parent)||q;
const KINDS={setting:['New setting','The same skill in a new place.'],applied:['Applied problem','A word problem with two or three steps.'],challenge:['Challenge','Harder numbers, or an earlier idea mixed in.']};
const LANDMARK_COST=REALM.landmarkCost, CONTRACT_REWARD=window.Board?.REWARD||3, landmarkDefs=window.Outpost?.landmarks||[];
/* Skill points are shown and spent only where the workshop is (linear algebra, as in 1.4.1). Elsewhere the stored `points`
   field is kept but not shown, and each chapter's landmark is built as soon as the chapter is complete (design-4). */
const SP=!!F.workshop;
/* A module whose feature is off is not loaded by realm.html and never called here. */
const dock=F.docking&&typeof Docking!=='undefined'?Docking:null, hands=F.handson&&window.HandsOn||null, board=F.board&&window.Board||null, contracts=F.contracts&&window.Contracts||null;
const labs={concept:typeof ConceptLab!=='undefined'?ConceptLab:null,vector3d:typeof VisualLab!=='undefined'?VisualLab:null,graph2d:typeof Graph2D!=='undefined'?Graph2D:null,scene3d:typeof Labs3D!=='undefined'?Labs3D:null};
const lab=name=>F.labs.includes(name)&&labs[name]||null, labsHTML=q=>['concept','vector3d','graph2d','scene3d'].map(n=>lab(n)?lab(n).html(q):'').join('');
/* Workshop tools (packs with features.workshop). groups: [label, [field names], [default values]]. */
const toolDefs=!F.workshop?[]:[
{id:'vector',name:'Vector calculator',symbol:'↗',desc:'Add vectors, find a dot product, and measure their magnitudes.',need:1,cost:1,action:'Calculate →',groups:[['VECTOR A (X, Y)',['A x','A y'],[3,4]],['VECTOR B (X, Y)',['B x','B y'],[1,2]]]},
{id:'matrix',name:'2 × 2 matrix solver',symbol:'▦',desc:'Find a determinant and solve a two-equation linear system.',need:5,cost:1,action:'Solve →',groups:[['MATRIX [A B; C D]',['a','b','c','d'],[2,1,1,3]],['RIGHT-HAND SIDE [E, F]',['e','f'],[5,6]]]},
{id:'projection',name:'Projection utility',symbol:'⊥',desc:'Resolve one vector along another and find its perpendicular component.',need:10,cost:1,action:'Project →',groups:[['VECTOR A (X, Y)',['A x','A y'],[3,4]],['PROJECT ONTO B (X, Y)',['B x','B y'],[1,0]]]},
{id:'solve3',name:'3 × 3 system solver',symbol:'▩',desc:'Find a 3 × 3 determinant and solve three equations in three unknowns.',need:14,cost:2,action:'Solve →',groups:[['ROW 1',['a11','a12','a13'],[2,1,0]],['ROW 2',['a21','a22','a23'],[1,3,1]],['ROW 3',['a31','a32','a33'],[0,1,2]],['RIGHT-HAND SIDE',['b1','b2','b3'],[3,5,3]]]},
{id:'linefit',name:'Line fitter',symbol:'⟋',desc:'Fit the least-squares line through three points and report the squared error.',need:22,cost:3,action:'Fit line →',groups:[['POINT 1 (X, Y)',['x1','y1'],[0,1]],['POINT 2 (X, Y)',['x2','y2'],[1,3]],['POINT 3 (X, Y)',['x3','y3'],[2,4]]]},
{id:'eigen',name:'2 × 2 eigen analyzer',symbol:'λ',desc:'Find the trace, determinant, eigenvalues and eigenvectors of a 2 × 2 matrix.',need:28,cost:4,action:'Analyze →',groups:[['MATRIX [A B; C D]',['a','b','c','d'],[4,1,2,3]]]}
];
const chapterDone=(i,done)=>!!chapters[i]&&chapters[i].ids.length>0&&chapters[i].ids.every(id=>done.has(id));
const chapterPractice=i=>chapters[i]?.practice||[];
const chapterMastered=(i,done)=>chapterDone(i,done)&&chapterPractice(i).length>0&&chapterPractice(i).every(id=>done.has(id));
/* Each save has a seed that decides the numbers in its missions. Seed 0 means the authored numbers;
   saves made before 1.4 have no seed and so keep them. Tests pin the seed through window.VG_SEED.
   Since 2.0 the seed is global (save-store.js) and every realm's numbers use it, unless the save gives
   this realm its own seed (a 1.x backup imported into an existing save keeps its numbers that way). */
const newSeed=()=>Number.isInteger(window.VG_SEED)?window.VG_SEED:1+Math.floor(Math.random()*2147483646);
const fresh=()=>({solved:[],xp:0,points:0,tools:[],clean:[],revealed:[],landmarks:[],contracts:[],reviews:{},errors:{},rolls:{},seed:store?store.seed(realmId):newSeed()});
const DAY=86400000, REVIEW_DAYS=[1,3,7,16,35,90];
/* Accepts decimals ("1.5", "1,5"), fractions ("7/6", "-3/4"), mixed numbers ("1 1/2") and a typographic minus. */
function parseNumber(raw){const t=String(raw??'').trim().replace(/[−–]/g,'-').replace(/\s+/g,' ');if(!t)return NaN;const m=t.match(/^([-+]?)(?:(\d+) )?(\d+) ?\/ ?(\d+)$/);if(m){const d=Number(m[4]);if(!d)return NaN;const v=Number(m[2]||0)+Number(m[3])/d;return m[1]==='-'?-v:v}const plain=t.replace(',','.');return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(plain)?Number(plain):NaN}
/* A whole number typed with thousands commas ("1,432" for 1432). parseNumber reads the first comma as a decimal point
   ("1,5" is 1.5), so "1,432" is 1.432. Where the wanted value is known, fits(x) says whether x would be accepted: the
   decimal reading is tried first, and the grouped reading is used only when the decimal one does not fit and it does.
   So "1,432" is right for both 1.432 and 1432, and a comma never costs a miss by itself. */
const entryNote='Decimals or fractions are accepted. Try 1.5, 1,5 or 7/6. For thousands, 1050 and 1,050 both work.';
const GROUPED=/^[-+]?\d{1,3}(?:,\d{3})+(?:\.\d+)?$/;
function readNumber(raw,fits){const v=parseNumber(raw),t=String(raw??'').trim().replace(/[−–]/g,'-');if(!GROUPED.test(t))return v;const g=Number(t.replace(/,/g,''));return !Number.isFinite(v)||(fits&&!fits(v)&&fits(g))?g:v}
/* Rebuild a save from its claims. Progress must respect prerequisites; XP and skill points are
   recomputed; purchases are kept only while the budget covers them. Saves from 1.1 and 1.2
   (solved, xp, points, tools) load unchanged: the newer fields are optional. */
function normalize(s){if(!s||!Array.isArray(s.solved)||!Array.isArray(s.tools)||s.solved.some(x=>typeof x!=='string')||s.tools.some(x=>typeof x!=='string'))throw Error('Invalid save');let wanted=new Set(s.solved),done=new Set(),changed=true;while(changed){changed=false;for(const q of quests)if(wanted.has(q.id)&&!done.has(q.id)&&(q.prereqs||[]).every(id=>done.has(id)||(!byId.has(id)&&wanted.has(id)))){done.add(q.id);changed=true}}let xp=quests.filter(q=>done.has(q.id)).reduce((n,q)=>n+(Number(q.xp)||0),0), tools=[];
 const strings=a=>Array.isArray(a)?[...new Set(a.filter(x=>typeof x==='string'))]:[];
 const signed=strings(s.contracts).filter(id=>{const d=(board?.defs||[]).find(x=>x.id===id);return d&&d.needs.every(n=>done.has(n))});
 let budget=done.size+CONTRACT_REWARD*signed.length;
 for(const t of toolDefs)if(s.tools.includes(t.id)&&done.size>=t.need&&budget>=t.cost){tools.push(t.id);budget-=t.cost}
 const landmarks=[];if(!SP){for(let i=0;i<landmarkDefs.length;i++)if(chapterDone(i,done))landmarks.push(i)}else for(const i of Array.isArray(s.landmarks)?[...new Set(s.landmarks)].filter(Number.isInteger).sort((a,b)=>a-b):[])if(i>=0&&i<landmarkDefs.length&&chapterDone(i,done)&&budget>=LANDMARK_COST){landmarks.push(i);budget-=LANDMARK_COST}
 /* Reviews were a bare count in 1.3; they are now {n: passes in a row, last: time of the last drill}. */
 const stamp=x=>Number.isFinite(x)&&x>0?x:0, entries=o=>o&&typeof o==='object'&&!Array.isArray(o)?Object.entries(o):[];
 const reviews={};for(const [id,r] of entries(s.reviews)){if(!done.has(id))continue;if(Number.isInteger(r)&&r>0)reviews[id]={n:Math.min(r,999),last:0};else if(r&&Number.isInteger(r.n)&&r.n>=0&&(r.n>0||stamp(r.last)))reviews[id]={n:Math.min(r.n,999),last:stamp(r.last)}}
 const errors={};for(const [id,e] of entries(s.errors)){if(!byId.has(id)||!e||!Number.isInteger(e.n)||e.n<1)continue;const pit={};for(const [k,c] of entries(e.pit))if(/^\d$/.test(k)&&Number.isInteger(c)&&c>0)pit[k]=Math.min(c,999);errors[id]={n:Math.min(e.n,999),last:stamp(e.last),pit}}
 const rolls={};for(const [id,r] of entries(s.rolls))if(byId.has(id)&&Number.isInteger(r)&&r>0)rolls[id]=Math.min(r,9999);
 const seed=Number.isInteger(s.seed)&&s.seed>=0?s.seed:0;
 const assisted=strings(s.assisted).filter(id=>byId.has(id)&&!done.has(id));
 /* Concepts whose Tune it bonus was passed (4.4): learn ids. Absent in older saves and kept absent until there is one. */
 const tuned=strings(s.tuned).filter(id=>byId.has(id)&&!byId.get(id).parent);
 /* Skip-ahead checks that were failed and whose chapter is not complete yet (skip.js). Most saves have none, and then the field is absent. */
 const skips=window.VGSkip?.tidy(s.skips,chapters,done)||null;
 return {solved:[...done],xp,points:budget,tools,clean:strings(s.clean).filter(id=>done.has(id)),revealed:strings(s.revealed).filter(id=>byId.has(id)&&!done.has(id)),landmarks,contracts:signed,reviews,errors,rolls,seed,...(assisted.length?{assisted}:{}),...(skips?{skips}:{}),...(tuned.length?{tuned}:{}),...(window.VGExpedition?.restore(s.expedition,chapters,done,REALM.sectors)||{})}}
/* Disposers of the 3D benches (labs3d.js) in the dialog and on the page: called before those views are closed, replaced or left. */
let dialogLabsOff=null, pageLabsOff=null, visitOutpost=false;
let flightController=null, handsController=null, skipDraft=null, missionSession=0, dirty=false, returnKey=null, returnDd=null, activeVariant=null, currentMission=null, practiceCount=0;
const practiceSalt=Number.isInteger(window.VG_SEED)?0:Math.floor(Math.random()*1e6);
/* The playable version of a mission. Unsolved: numbers fixed by the save's seed and the mission's roll
   (the roll goes up when the solution is revealed). Solved: new numbers on every practice visit. */
let practiceRolls={};
function instantiate(base){
 const id=base.id;if(!window.Gen?.has(id))return base;
 const original=()=>Gen.instance(base,state.seed,state.rolls[id]||0);
 if(!state.solved.includes(id))return original();
 // Rebuild the previous prompt from its roll. Share only this small cache
 // across tabs, without writing to the save or advancing an unfinished retry.
 const key='mathcosmos-practice-'+realmId,seed=state.seed||1;
 try{
  const cached=JSON.parse(localStorage.getItem(key));
  if(cached?.seed===seed&&cached.rolls&&typeof cached.rolls==='object'&&!Array.isArray(cached.rolls))practiceRolls=cached.rolls;
 }catch(e){}
 const prior=practiceRolls[id],last=Number.isSafeInteger(prior)?Gen.instance(base,seed,prior):original();
 const result=Gen.replay(base,seed,1000+practiceSalt+(++practiceCount),last.prompt);
 practiceRolls[id]=result.roll;
 if(!loadFailed())try{localStorage.setItem(key,JSON.stringify({seed,rolls:practiceRolls}))}catch(e){}
 return result.mission;
}
/* The roll after a revealed solution. Two rolls can draw the same numbers, and the answer has just been shown, so the
   next roll must be a different problem: a different prompt always, and a different answer too when the mission has
   enough different answers (with only two or three, "always different" would give the next answer away).
   At most 24 rolls are looked at; the roll stays one integer per mission in the save. */
function nextRoll(base,shown){const start=state.rolls[base.id]||0,key=m=>JSON.stringify(m.answer),seen=key(shown),tries=[];
 for(let r=start+1;r<=start+24;r++){const m=Gen.instance(base,state.seed,r);if(m!==base)tries.push([r,m])}
 const other=tries.filter(([,m])=>m.prompt!==shown.prompt),wide=new Set(tries.map(([,m])=>key(m))).size>=5;
 const pick=(wide&&other.find(([,m])=>key(m)!==seen))||other[0];state.rolls[base.id]=Math.min(pick?pick[0]:start+1,9999)}
/* Spaced review: after n passes in a row the next drill is due REVIEW_DAYS[n-1] days later; a miss resets n. */
const reviewDue=id=>{const r=state.reviews[id];return r&&r.last?r.last+REVIEW_DAYS[Math.min(Math.max(r.n,1),REVIEW_DAYS.length)-1]*DAY:0};
const reviewCount=id=>state.reviews[id]?.n||0;
/* A pass moves the concept one step along the ladder only when its review was due; an early pass keeps the step, so
   quick repeats cannot push a review out to 90 days (Codex 4). A concept never reviewed (no date yet) is due. */
function recordReview(id,passed){const r=state.reviews[id]||{n:0,last:0},now=Date.now(),due=!r.last||reviewDue(id)<=now;state.reviews[id]={n:passed?(due?r.n+1:r.n):0,last:now};save()}
/* Error notebook: every miss is logged per mission, with the pitfall the player says applied. */
function recordError(id){const e=state.errors[id]||{n:0,last:0,pit:{}};state.errors[id]={n:e.n+1,last:Date.now(),pit:e.pit};save()}
const openError=id=>{const e=state.errors[id],r=state.reviews[id];return !!e&&!(r&&r.n>0&&r.last>e.last)};
const ago=t=>{if(!t)return 'earlier';const d=Math.floor((Date.now()-t)/DAY);return d<=0?'today':d===1?'yesterday':d+' days ago'};
/* Save format 2 (save-store.js, docs/SAVE-V2.md): this page reads and writes only its own realm's slice,
   which is the 1.4.1 save without the seed. A realm entered for the first time gets a fresh slice. */
/* Parked progress: what the stored slice says about missions this page does not know. normalize() drops them, and that
   is right for what the page shows, but a mission is also unknown when one of the pack's scripts did not load (a weak
   connection, an incomplete offline copy) or when the save comes from a newer release. So those entries are kept aside
   and written back unchanged with every save; they count again as soon as a page knows the missions. Most saves have
   none, and then the stored slice is exactly the state. */
let parked=null;
/* Since 4.4 a known mission that normalize() drops while the stored slice lists it as solved (its prerequisite did not
   load, so the chain broke) is parked too, with its first-try star and review record: a partial load never deletes
   stored progress (Codex 3). park() runs right after normalize(), so `state` is the page's view of the same slice. */
function park(s){const o=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{},ok=id=>typeof id==='string'&&id!==''&&id.length<=40&&id!=='__proto__',have=new Set(state.solved),stored=new Set(Array.isArray(o(s).solved)?o(s).solved:[]);
 const unknown=id=>ok(id)&&!byId.has(id),dropped=id=>ok(id)&&byId.has(id)&&stored.has(id)&&!have.has(id),keep=id=>unknown(id)||dropped(id);
 const list=(a,f)=>Array.isArray(a)?[...new Set(a.filter(f))].slice(0,5000):[],map=(m,f)=>Object.fromEntries(Object.entries(o(m)).filter(([id])=>f(id)).slice(0,5000));
 const p={solved:list(o(s).solved,keep),clean:list(o(s).clean,keep),reviews:map(o(s).reviews,keep),errors:map(o(s).errors,unknown),rolls:map(o(s).rolls,unknown),assisted:list(o(s).assisted,unknown),tuned:list(o(s).tuned,unknown)};
 parked=Object.values(p).some(v=>Array.isArray(v)?v.length:Object.keys(v).length)?p:null}
const sliceOf=s=>{const {seed,...slice}=s,p=parked;if(!p)return slice;const add=(a,b)=>[...a,...b.filter(x=>!a.includes(x))],tuned=add(slice.tuned||[],p.tuned||[]),assisted=add(slice.assisted||[],p.assisted);
 return {...slice,solved:add(slice.solved,p.solved),clean:add(slice.clean,p.clean),reviews:{...p.reviews,...slice.reviews},errors:{...p.errors,...slice.errors},rolls:{...p.rolls,...slice.rolls},...(assisted.length?{assisted}:{}),...(tuned.length?{tuned}:{})}};
/* A realm script that failed to load (realm.html lists it in window.VG_LOAD_FAILED) means this page knows only part of
   the realm, so it writes nothing at all until a reload (Codex 3). */
const loadFailed=()=>Array.isArray(window.VG_LOAD_FAILED)&&window.VG_LOAD_FAILED.length>0;
/* "Nothing at all" includes the shared part of the save (stardust paid on load, the resume point): every module on this
   page writes through VGSave, so its writers are switched off here for the rest of the visit. Reading still works. */
if(loadFailed()&&store)for(const k of ['putRealm','putMeta','setIntroSeen','markBackup','importAny','reset','resetAll'])if(typeof store[k]==='function')try{store[k]=k==='importAny'?()=>({ok:false,error:'Part of this realm did not load. Reload the page, then try again.'}):()=>false}catch(e){}
let state=fresh(),view='campaign';try{const slice=store.realm(realmId);if(slice){state=normalize({...slice,seed:store.seed(realmId)});park(slice)}else if(!loadFailed())store.putRealm(realmId,sliceOf(state))}catch(e){}
/* What storage holds for this realm, as this page last read or wrote it. If another page replaces it (a backup
   restored on the star map or in another tab, a reset), this page reloads instead of writing its old copy over it. */
const storedNow=()=>{try{return JSON.stringify([store.realm(realmId),store.seed(realmId)])}catch(e){return ''}};let known=storedNow();
const reloadIfReplaced=()=>{if(storedNow()===known)return false;try{window.location.reload()}catch(e){}return true};
window.addEventListener?.('pageshow',e=>{if(e&&e.persisted)reloadIfReplaced()});
window.addEventListener?.('storage',e=>{if(!e||!e.key||e.key===store.KEY){reloadIfReplaced();chip()}});
const $=s=>document.querySelector(s), content=$('#content'), dialog=$('#dialog'), dc=$('#dialog-content');const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* One calm banner per kind and session, on the page and inside the open dialog, instead of an alert on every save. */
const banners=new Set();
function banner(kind){if(banners.has(kind)||typeof document==='undefined'||!document.body?.insertBefore)return;banners.add(kind);
 const text=kind==='load'?'Part of this realm did not load, so progress is paused. Reload to try again.':'Your browser could not save your progress. Export a backup to keep it.';
 const make=()=>{const b=document.createElement('div');b.className='vg-banner vg-banner-'+kind;b.setAttribute('role','status');b.innerHTML=`<p>${esc(text)}</p>${kind==='load'?'<button type="button" class="secondary" data-banner="reload">Reload</button>':'<button type="button" class="secondary" data-banner="export">Export a backup</button>'}`;b.querySelector('[data-banner]').onclick=()=>{if(kind==='load'){try{window.location.reload()}catch(e){}return}try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(exportAll(),null,2)],{type:'application/json'}));a.download='mathcosmos-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);try{if(!lastSkipped)store?.markBackup?.()}catch(e){}}catch(e){}};return b};
 document.body.insertBefore(make(),document.body.firstChild);if(dialog?.insertBefore&&dc)dialog.insertBefore(make(),dc)}
const save=()=>{dirty=true;if(loadFailed()){banner('load');return}let ok=false;try{ok=store.putRealm(realmId,sliceOf(state))}catch(e){}known=storedNow();if(!ok)banner('save')};if(loadFailed()){if(document.body)banner('load');else document.addEventListener?.('DOMContentLoaded',()=>banner('load'))}const solved=q=>state.solved.includes(q.id);const available=q=>(q.prereqs||[]).every(id=>state.solved.includes(id));/* The top rank needs every mission. A pack whose top rank is planned for more missions than are written yet
   (practice missions still to come) has its ranks scaled down to the missions that exist, so every rank can be reached. */
const ranks=(()=>{const planned=REALM.ranks.find(r=>r.top)?.at||0,scale=planned>quests.length?quests.length/planned:1;let last=-1;return REALM.ranks.map(r=>{const at=r.top?Math.max(scale<1?last+1:r.at,quests.length):scale<1?Math.max(last+1,Math.round(r.at*scale)):r.at;last=at;return [at,r.title,!r.top&&Number.isInteger(r.learnAt)?r.learnAt:null]})})();
/* A rank is held by missions solved (learn and practice together) or, where the pack gives the rank a `learnAt`, by
   concepts learned alone. The second way keeps a player who learned concepts before practice missions existed at the
   rank they had. The top rank has no `learnAt`. A pack without `learnAt` ranks by missions solved alone. */
const learnedCount=()=>learnQuests.filter(q=>state.solved.includes(q.id)).length;
const rankIndex=()=>{const n=state.solved.length,l=learnedCount();let at=0;ranks.forEach(([need,,learnAt],i)=>{if(n>=need||(learnAt!==null&&l>=learnAt))at=i});return at};
const rank=()=>ranks[rankIndex()][1];
/* The next rank, or null at the top: [how many are still needed by the shorter way, title, whether that way counts
   concepts]. Practice does not move a count of concepts, so the strip names what it counts (rankGap). */
const nextRank=()=>{const r=ranks[rankIndex()+1];if(!r)return null;const byAll=r[0]-state.solved.length,byLearn=r[2]!==null?r[2]-learnedCount():Infinity,concepts=byLearn<byAll;return [Math.max(1,concepts?byLearn:byAll),r[1],concepts]};
const rankGap=()=>{const u=nextRank();return u?`${u[0]} ${u[2]?'NEW CONCEPT':'MISSION'}${u[0]===1?'':'S'} TO ${esc(u[1])}`:'HIGHEST RANK REACHED'};/* Levels grow slower (design-4): level L needs 150·L·(L−1) XP in all (300 for level 2, 900 for 3, 1,800 for 4), so a whole realm is about 13 levels, not 80. */
const levelAt=xp=>{const x=Math.max(0,Number(xp)||0);let L=Math.max(1,Math.floor((1+Math.sqrt(1+x/37.5))/2));while(150*(L+1)*L<=x)L++;while(L>1&&150*L*(L-1)>x)L--;return L},level=()=>levelAt(state.xp),toNextLevel=()=>{const L=level();return 150*(L+1)*L-state.xp};/* The next step on the main path is a learn mission; practice is offered once every concept is learned. */
let miraPlayer=null;
function stopMira(){
 miraPlayer?.destroy();
 miraPlayer=null;
}
const next=()=>learnQuests.find(q=>!solved(q)&&available(q))||quests.find(q=>!solved(q)&&available(q));
/* The collection (docs/COLLECTION.md, docs/COLLECTION-API.md): stardust, figures and achievements, shared by every realm.
   It is paid from what the save holds, so every settle below comes after save(). Nothing here changes XP, answers,
   hints or what counts as solved. A page without the collection scripts skips all of it. */
const coll=()=>window.VGCollection||null, collUI=()=>window.VGCollectionUI||null;
/* The chip in the top bar: the equipped figure and the stardust in hand. collection/ui.js draws it, keeps it up to date and
   opens the collection when it is pressed. Without that file there is nothing to open, so the count is shown and the button is off. */
function chip(){const el=$('#collection-chip'),c=coll();if(!el||!c)return;let drawn=false;
 try{if(typeof collUI()?.chip==='function'){/* The word is hidden on a phone; the interface also gives the button a spoken name and a tooltip. */collUI().chip(el,{label:'Collection',name:'Collection'});drawn=true}}catch(e){}
 if(!drawn){let n=0;try{n=Number(c.dust())||0}catch(e){}el.innerHTML=`<i aria-hidden="true">✧</i> <b>${n}</b><span class="collection-chip-word"> stardust</span>`;el.disabled=true;el.setAttribute?.('aria-label',n+' stardust')}
 el.hidden=false}
/* Shows what was just earned (a toast from collection/ui.js) and brings the chip up to date. Returns the events. */
/* While a mission's win card shows the pay (quietPay), the interface is told through shown() instead of a toast. */
let quietPay=false;
function earned(events){const list=Array.isArray(events)?events:[];chip();if(list.length)try{const ui=collUI();if(quietPay)ui?.shown?.(list);else ui?.toast?.(list)}catch(e){}return list}
/* Pays what is not yet paid. perks is true only right after a solve made on this page: then the equipped figure's perk counts.
   On load, after an import or a reset, past work is paid at the base rates (docs/COLLECTION.md). */
const settleDust=(perks,played)=>{let events=[];try{events=coll()?.settle(undefined,{perks:perks===true,played:played===true})||[]}catch(e){}return earned(events)};
const drillDust=()=>{let events=[];try{events=coll()?.onDrillDone()||[]}catch(e){}return earned(events)};
const dustIn=events=>events.reduce((n,e)=>n+(Number.isFinite(e?.dust)?e.dust:0),0);
function stats(){/* A new player sees less: the counters wait for a first solve, the review cards for three (update.css). */{const b=document.body,n=state.solved.length;if(b&&b.classList&&b.classList.toggle){b.classList.toggle('vg-new',n<1);b.classList.toggle('vg-early',n<3);b.classList.toggle('vg-skills',view==='skills')}}$('#xp').textContent=state.xp;$('#level').textContent=level();$('#points').textContent=state.points;{const sp=document.querySelector('.sp-stat');if(sp)sp.hidden=!SP;const where=document.getElementById?.('top-realm');if(where)where.textContent=REALM.name}$('#side-rank').textContent=rank();$('#top-view').textContent=({campaign:'Campaign',skills:'Skill tree',workshop:'Workshop',artifacts:'Artifacts',guide:'Field guide',visual:'Visual lab'})[view];document.querySelectorAll('.nav').forEach(b=>{const on=b.dataset.view===view;b.classList.toggle('active',on);b.setAttribute('aria-current',on?'page':'false')})}
/* The skip-ahead check is one long form (a chapter can have nine problems). Once something is typed in it, a tap on the
   dimmed area around the dialog does nothing, and Close, Escape and Back ask before the answers are thrown away.
   skipDraft is set while a check is open and not handed in; it says whether any field has text. */
function mayClose(how){let typed=false;try{typed=!!skipDraft&&skipDraft()}catch(e){}if(!typed)return true;if(how==='backdrop')return false;const msg='Leave the check? The answers you typed will be cleared.';return !!(window.confirm?window.confirm(msg):confirm(msg))}
let activity=null,winCleanup=null;
function stopActivity(){
 activity?.destroy();activity=null;
 winCleanup?.();winCleanup=null;
}
function toolkit(id='all',realm=realmId,recall=false){
 if(!window.VGToolkit||!window.VGHacks?.list(realm).length)return;
 open('<section class="tk" id="toolkit"></section>', '<div class="eyebrow mission-label">Mira’s Toolkit</div>');
 dialog.removeAttribute?.('aria-labelledby');
 activity=window.VGToolkit.mount($('#toolkit'),{
   realm,solved:state.solved,id,recall,readNumber,
   avoid:currentMission?.answer?.filter?.(Number.isFinite)||[],
   notify:ok=>{dirty=true;if(!ok)banner('save');chip()},
   lesson:key=>byId.get(key)?.topic||key
 });
}
function courier(){
 if(!window.VGCourier)return;
 open('<section id="courier"></section>', '<div class="eyebrow mission-label">Flight school</div>');
 activity=window.VGCourier.mount($('#courier'),{store});
}
function toolkitLink(){
 const n=window.VGHacks?.list(realmId).length;
 return n?`<button type="button" data-toolkit="all" class="tk-link"><strong>Mira’s Toolkit</strong><span>${n} hands-on ${n===1?'lab':'labs'} →</span></button>`:'';
}
function learnPin(id){
 return window.VGToolkit?.pin(realmId,id)||'';
}
content.addEventListener?.('click',event=>{
 const b=event.target.closest?.('button');
 if(b?.dataset.toolkit)toolkit(b.dataset.toolkit);
 if(b?.dataset.tkPin)window.VGToolkit.toggle(realmId,b);
 if(b?.dataset.tkDrill)review(b.dataset.tkDrill);
});
function open(html,label=''){
 window.VGReading?.resetZoom?.();
 stopActivity();
 // Dismiss the previous mission's transient rewards on deliberate navigation.
 // Its persisted XP, collection and combo stay in the save.
 dialog.querySelectorAll?.('.feel-float,.feel-flash,.feel-badge,.vgc-toast').forEach(el=>el.remove());
 window.VGRadio?.back();
 stopMira();
 skipDraft=null;handsController?.destroy();handsController=null;if(!dialog.open){const a=document.activeElement;returnKey=a?.dataset?.quest?`[data-quest="${a.dataset.quest}"]`:a?.id?'#'+a.id:null;/* The drop-down the dialog was opened from stays open when the dialog closes (see the close handler). */const panel=a?.closest?.('.dd-panel');returnDd=(panel&&document.getElementById?.(panel.getAttribute('aria-labelledby'))?.dataset?.dd)||null}missionSession++;activeVariant=null;flightController?.destroy();flightController=null;stopDialogLabs();dc.innerHTML=`<div class="modal"><div class="modal-head">${label||'<div></div>'}<button class="close" aria-label="Close dialog">×</button></div>${html}</div>`;dc.querySelector('.close').onclick=()=>{if(mayClose())dialog.close()};if(label&&window.VGRadio){
   const head=dc.querySelector('.modal-head'), player=window.VGRadio.mount(head);
   if(player)head.insertBefore(player,head.querySelector('.close'));
 }
 dialog.showModal();dialog.scrollTop=0}
function pageHead(k,title,desc){return `<div class="page-head"><div class="eyebrow">${k}</div><h1>${title}</h1><p>${desc}</p></div>`}
/* A mission card: its topic (no id), plain status words, then XP, tier, star, notebook flag and medal. */
function questCard(q){const st=solved(q)?'done':available(q)?'':'locked',status=st==='done'?'<span aria-hidden="true">✓</span> Done':st===''?'Ready <span aria-hidden="true">↗</span>':'<span aria-hidden="true">◇</span> Locked';return `<button class="quest ${st}" data-quest="${esc(q.id)}"><div class="quest-top"><span>${esc(q.topic)}</span><span class="status">${status}</span></div><h4>${esc(q.title)}</h4><p>${q.xp} XP &nbsp;·&nbsp; <span class="tier-badge" data-tier="${esc(String(q.tier).toLowerCase())}">${esc(q.tier)}</span>${state.clean.includes(q.id)?' &nbsp;·&nbsp; <span aria-hidden="true">★</span> first try':''}${openError(q.id)?' &nbsp;·&nbsp; in notebook':''}${window.VGMastery?.cardBadge?.(q,state.solved,practiceOf(q.id),state.reviews)||''}${goldHint(q)}</p></button>`}
/* A concept with every practice mission solved but no passed review drill is one drill away from gold (design-3). */
function goldHint(q){if(q.parent||!solved(q)||!window.VGMastery?.needsReview?.(q,state.solved,practiceOf(q.id),state.reviews))return '';return ' &nbsp;·&nbsp; <span class="gold-hint">pass a review drill for gold</span>'}
/* Drop-downs: one per chapter in every long list. A button with aria-expanded shows or hides its panel. Which ones
   are open is remembered until the page is reloaded; until a drop-down is touched, only the current chapter is open. */
const ddOpen=new Map(), ddViews=['campaign','skills','guide','artifacts'];
/* A chapter that becomes the current one opens, even if the player had looked into it and closed it earlier: its
   remembered toggles are dropped once, in render(). The player can still close it afterwards. */
let ddCurrent=null;
function ddFollow(){const cur=currentChapter();if(ddCurrent!==null&&cur!==ddCurrent)ddViews.forEach(v=>ddOpen.delete(v+':'+cur));ddCurrent=cur}
const currentChapter=()=>{let i=chapters.findIndex(c=>c.ids.some(id=>!state.solved.includes(id)));if(i<0)i=chapters.findIndex(c=>(c.practice||[]).some(id=>!state.solved.includes(id)));return i<0?0:i};
function dropdown(key,o,body){const open=ddOpen.has(key)?ddOpen.get(key):!!o.open,id='dd-'+key.replace(/[^a-z0-9]+/gi,'-'),h=o.level||'h3';
 return `<section class="sector dd${o.tone?' dd-'+o.tone:''}" data-ch="${((Number(o.number)||1)-1)%8+1}"><${h} class="dd-head"><button type="button" class="dd-toggle" id="${id}-btn" data-dd="${esc(key)}" aria-expanded="${open}" aria-controls="${id}"><span class="sector-number" aria-hidden="true">${String(o.number).padStart(2,'0')}</span><span class="dd-title"><span class="dd-name">${esc(o.name)}</span>${o.blurb?`<span class="dd-blurb">${esc(o.blurb)}</span>`:''}</span><span class="dd-meta"><span class="dd-count">${o.count}</span>${(o.bars||[]).map(([share,kind])=>`<span class="dd-bar dd-bar-${kind}" aria-hidden="true"><i style="width:${Math.round(100*Math.max(0,Math.min(1,share)))}%"></i></span>`).join('')}</span><span class="dd-chev" aria-hidden="true"></span></button></${h}><div class="dd-panel" id="${id}" role="region" aria-labelledby="${id}-btn"${open?'':' hidden'}>${body}</div></section>`}
/* What a chapter's drop-down button says and shows: learn progress, practice progress, and a bar for each. */
function chapterProgress(i){const c=chapters[i],qs=c.ids.map(id=>byId.get(id)),ps=chapterPractice(i),n=qs.filter(solved).length,pn=ps.filter(id=>state.solved.includes(id)).length,done=qs.length>0&&n===qs.length,mastered=done&&ps.length>0&&pn===ps.length;
 return {qs,ps,n,pn,done,mastered,tone:mastered?'mastered':done?'complete':n||pn?'started':'',count:`${n} / ${qs.length} ${practicePlanned?'learned':'complete'}${ps.length?` · ${pn} / ${ps.length} practice`:''}${mastered?' <b class="dd-badge">★ MASTERED</b>':done?' <b class="dd-badge">✦ COMPLETE</b>':''}`,bars:[[qs.length?n/qs.length:0,'learn'],...(ps.length?[[pn/ps.length,'practice']]:[])]}}
const chapterHead=(i,view,boss)=>{const c=chapters[i],p=chapterProgress(i);return {number:i+1,name:c.name,blurb:c.blurb,count:p.count+(boss&&boss.ready&&!boss.cleared?' · <b class="dd-badge boss-badge">Boss ready</b>':''),bars:p.bars,tone:p.tone,open:i===currentChapter(),level:view==='campaign'?'h3':'h2'}};
/* Bench missions (4.4.1): in each chapter, the first "new setting" practice mission whose concept has a dial model is
   played on the dial, not typed (the written problem stays one tap away). Worked out once, when first asked. */
let benchSet=null;
function benchIds(){if(benchSet)return benchSet;benchSet=new Set();const T=window.VGTune;if(!T?.can||!T?.mount)return benchSet;for(const c of chapters){for(const id of c.ids||[]){const q=byId.get(id);if(!q||q.parent)continue;const p=practiceOf(id).find(x=>x.kind==='setting');let ok=false;try{ok=!!p&&!!T.can(id,REALM.id)}catch(e){ok=false}if(ok){benchSet.add(p.id);break}}}return benchSet}
const isBench=q=>!!q&&benchIds().has(q.id);
function practiceChip(q){const st=solved(q)?'done':available(q)?'ready':'locked',letter=q.id.slice(-1).toUpperCase(),kind=isBench(q)?'Bench mission':KINDS[q.kind]?.[0]||'Practice',star=state.clean.includes(q.id);
 return `<button type="button" class="practice-chip ${st}" data-quest="${esc(q.id)}" data-kind="${esc(q.kind||'')}" aria-label="${esc(`Practice ${letter}, ${kind.toLowerCase()}: ${q.title}. ${st==='done'?'Solved'+(star?' on the first try':''):st==='ready'?'Ready':'Locked. Solve the learn mission first'}.`)}"><b class="pc-letter">${letter}</b><span class="pc-text"><span class="pc-kind">${esc(kind)}</span><span class="pc-title">${esc(q.title)}</span></span><span class="pc-state">${st==='done'?(star?'★':'✓'):st==='ready'?'↗':'◇ LOCKED'}</span></button>`}
/* One concept: its learn mission, and under it the practice missions for the same skill. */
function conceptRow(q){const ps=practiceOf(q.id);/* Practice shows once the learn mission is solved; before that the row is the learn mission alone (visual-4). */return `<div class="concept">${questCard(q)}${ps.length&&solved(q)?`<div class="practice-row" role="group" aria-label="${esc('Practice for '+q.topic)}"><span class="practice-label">Practice ${ps.filter(solved).length}&#8239;/&#8239;${ps.length}</span>${ps.map(practiceChip).join('')}</div>`:''}</div>`}
/* The 3D outpost (outpost3d.js): its layout from the save. The hero shows the model (or the flat picture behind its toggle);
   its controls sit in "Outpost and progress". Without outpost3d.js or scene3d.js the page shows the flat picture. */
const o3=()=>window.Outpost3D||null,o3layout=()=>o3().layout({sectors:REALM.sectors,quests,solved:state.solved,built:state.landmarks,landmarks:landmarkDefs,realmId:REALM.id,expedition:state.expedition,chapters,reviews:state.reviews,focus:REALM.sectors.findIndex(s=>s.name===next()?.sector)});
/* Sector payoff (sector-scene.js): Mira's scene when the last learn mission of a sector is solved, shown once per sector,
   and a row of replay buttons for every sector that is online. Without sector-scene.js there is neither. */
const sceneLib=()=>window.VGSectorScene||null;
function sceneFor(i,ch){const c=ch>=0?chapters[ch]:null;return sceneLib()?.build({sectors:REALM.sectors,quests,solved:state.solved,index:i,mentor:M.name,chapter:c?{name:c.name,landmark:landmarkDefs[ch]&&!state.landmarks.includes(ch)?landmarkDefs[ch].name:''}:null})||null}
/* The scene for a first solve of q, or '' (not the last of its sector, already shown, or no sector-scene.js). Marks it shown. */
function sceneAfter(q,ch){const S=sceneLib(),i=REALM.sectors.findIndex(s=>s.name===q.sector);if(!S||q.parent||i<0)return '';try{if(!S.online(quests,state.solved,q.sector)||S.seen(store,realmId).includes(i))return '';const sc=sceneFor(i,ch);if(!sc)return '';S.mark(store,realmId,i);return S.html(sc,{esc})}catch(e){return ''}}
function sceneRow(){const S=sceneLib();if(!S)return '';const on=REALM.sectors.map((s,i)=>[s,i]).filter(([s])=>S.online(quests,state.solved,s.name));return on.length?`<section class="sector-scenes" aria-label="Replay a sector scene"><span class="eyebrow">REPLAY ${esc(M.name.toUpperCase())}’S SCENES</span>${on.map(([s,i])=>`<button type="button" class="secondary sector-replay" data-scene="${i}"><span aria-hidden="true">▶</span> ${esc(s.name)}</button>`).join('')}</section>`:''}
function replayScene(i){const S=sceneLib(),s=REALM.sectors[i];if(!S||!s||!S.online(quests,state.solved,s.name))return;const sc=sceneFor(i,-1);if(!sc)return;S.mark(store,realmId,i);open(S.html(sc,{esc,heading:'h2',art:Outpost.scene(quests,state.solved,s.name,state.landmarks)})+'<div class="modal-actions"><button class="primary" id="scene-back">Back to the campaign</button></div>');const b=$('#scene-back');if(b)b.onclick=()=>dialog.close();dc.querySelector('#sector-scene-'+i)?.focus?.()}
function bossOptions(){
 return {chapters,state,byId,save,open,dialog,dc,readNumber,onEvent:(event,el)=>{
   if(event==='hit'||event==='miss'||event==='hold')window.VGFeel?.[event](el);
   else if(event==='clear'||event==='replay')window.VGRadio?.cue('launch',1.75);
 }};
}
/* The campaign view (visual-4, design-5): the outpost hero with one big button for the next mission, then the chapter list
   (each chapter shows its boss as one row), then one collapsed "Outpost and progress" section with everything else. */
function campaign(){const bosses=bossItems();
 return `${hero(bosses)}${toolkitLink()}<section class="chapters" aria-labelledby="chapters-title"><div class="section-head"><h2 id="chapters-title">Chapters</h2><p>${esc(SP?C.chaptersNote:String(C.chaptersNote||'').replace(/to unlock a landmark for the (\w+)/,'to build its landmark in the $1'))}</p></div>${chapters.map((c,i)=>{const p=chapterProgress(i);return dropdown('campaign:'+i,chapterHead(i,'campaign',bosses[i]),`${skipOffer(i)}${practicePlanned?`<div class="concept-list">${p.qs.map(conceptRow).join('')}</div>`:`<div class="quest-list">${p.qs.map(questCard).join('')}</div>`}${p.qs.length?'':'<p class="chapter-empty">The missions for this chapter are still being written.</p>'}${p.done&&landmarkDefs[i]?`<p class="chapter-note">${state.landmarks.includes(i)?'<span aria-hidden="true">✦</span> '+esc(landmarkDefs[i].name)+' built.':'Chapter complete. The '+esc(landmarkDefs[i].name)+' blueprint is available in the skill tree.'}</p>`:''}${p.mastered?'<p class="chapter-note chapter-mastered"><span aria-hidden="true">★</span> Chapter mastered. Every practice mission here is solved.</p>':''}${bossRow(i,bosses[i])}`)}).join('')}</section>${moreSection()}`}
/* The path adapts (design-3). A concept is shaky when its learn mission was solved after two or more wrong checks or with
   help: not on the first try, and either two or more misses are logged or none at all (then help was used). "None at all"
   is read only from a solve made since 4.4, which starts the review record at step 0: an older save has no first-try
   stars, and its concepts are not all tricky. A passed review drill clears it. Next up then
   offers its practice first, and review drills pick it early. */
const shaky=id=>{const q=byId.get(id),r=state.reviews[id];if(!q||q.parent||!state.solved.includes(id)||state.clean.includes(id)||(r?.n||0)>0)return false;const n=state.errors[id]?.n||0;return n>=2||(n===0&&!!r)};
const fixFirst=q=>!!q&&!!q.parent&&shaky(q.parent);
function nextList(){const NU=window.VGNextUp,n=next();let list=[];try{list=NU?NU.pick({quests,solved:state.solved,available,next:n,shaky}):[]}catch(e){list=[]}return list.length?list:n?[n]:[]}
/* The hero: realm name and progress, the pack's title, the outpost picture and one big button for what to play next. */
function hero(bosses){const list=nextList(),q=list[0]||null,learned=learnQuests.filter(solved).length,first=!state.solved.length,target=q||learnQuests[0]||quests[0]||null;
 const kind=!q?'Realm complete':q.parent?(fixFirst(q)?'Practice first':'Practice'):first?'Start here':'Next mission';
 const meta=!q?'Every mission here is solved. Replay any of them with new numbers.':q.parent?(fixFirst(q)?`You found ${q.topic.toLowerCase()} tricky, so one more go first.`:(q.kind==='challenge'?'Challenge · choose your method':`${KINDS[q.kind]?.[0]||'Practice'} · ${q.topic}`)):q.topic;
 const boss=bosses.filter(b=>b&&b.ready&&!b.cleared).pop();
 return `<section class="realm-hero" aria-labelledby="realm-title"><p class="rh-eyebrow"><span>${esc(REALM.name)}</span> <span class="rh-count">${learned} of ${learnQuests.length} concepts learned</span></p><h1 id="realm-title">${C.homeTitle}</h1>${heroPicture()}<div class="rh-next"><button type="button" class="rh-go" id="begin" data-go="${esc(target?.id||'')}"><span class="rh-go-kind">${esc(kind)}</span><span class="rh-go-title">${esc(q?q.title:'Revisit the first mission')}</span><span class="rh-go-meta">${esc(meta)}</span><span class="rh-go-arrow" aria-hidden="true">▶</span></button>${boss?`<button type="button" class="rh-boss" data-boss-fight="${boss.i}" aria-haspopup="dialog"><span aria-hidden="true">◆</span> Chapter ${boss.i+1} boss is ready: ${esc(bossName(boss))}</button>`:''}</div></section>`}
/* The outpost picture: the 3D model (outpost3d.js) with the flat picture behind its toggle, or the flat picture alone. */
function heroPicture(){const O=o3(),flat=flatPicture();if(O)try{return `<div class="rh-pic">${O.picture(o3layout(),undefined,flat)}</div>`}catch(e){}return `<div class="rh-pic">${flat}</div>`}
function flatPicture(){const strip=h=>String(h).replace(/<ul class="outpost-status"[\s\S]*$/,'');
 if(learnQuests.some(solved))return strip(Outpost.scene(quests,state.solved,undefined,state.landmarks));
 /* Nothing built yet: a dimmed preview of the finished outpost, so the first view shows what is being built (visual-7). */
 const all=strip(Outpost.scene(quests,learnQuests.map(q=>q.id),undefined,landmarkDefs.map((_,i)=>i))).replace(/ role="img" aria-label="[^"]*"/,' aria-hidden="true" focusable="false"');
 return `<figure class="op-preview" role="img" aria-label="A preview of your finished outpost. Nothing is built yet: each lesson you learn builds part of it.">${all}<figcaption aria-hidden="true">Preview · your finished outpost</figcaption></figure>`}
/* Everything that is not the next step, folded into one section under the chapter list: the outpost's controls and
   sector list, sector scenes, the progress strip and mastery line, the review drill and, in linear algebra, the contracts. */
function moreSection(){const O=o3(),key='campaign:more',open=ddOpen.has(key)?ddOpen.get(key):false;let ctl='';if(O)try{ctl=O.controls(o3layout())}catch(e){ctl=''}
 if(!ctl){const h=String(Outpost.scene(quests,state.solved,undefined,state.landmarks)),k=h.indexOf('<ul class="outpost-status"');ctl=k>=0?h.slice(k):''}
 return `<details class="realm-more" data-dd="${key}"${open?' open':''}><summary><span class="rm-title">Outpost and progress</span><span class="rm-meta">Level ${level()} · ${state.solved.length} of ${quests.length} missions</span></summary><div class="rm-body">${ctl}${sceneRow()}${progressStrip()}${reviewBar()}${board?.html(quests,state.solved,state.contracts)||''}${contracts?.home(quests,state.solved)||''}</div></details>`}
function progressStrip(){const learned=learnQuests.filter(solved).length;return `<div class="strip"><div><strong>${String(state.solved.length).padStart(2,'0')} <span class="strip-of">/ ${quests.length}</span></strong><small>MISSIONS COMPLETE${learnQuests.length<quests.length?` · ${learned} / ${learnQuests.length} LEARNED`:''}</small></div><div><strong>LV ${String(level()).padStart(2,'0')}</strong><small>${rankGap()} · ${toNextLevel()} XP TO NEXT LEVEL</small></div>${SP?`<div><strong>${state.points}</strong><small>SKILL POINTS AVAILABLE</small></div>`:''}<div><strong>${state.clean.length} <span aria-hidden="true">★</span></strong><small>FIRST-TRY SOLVES</small></div></div>`}
function reviewBar(){if(state.solved.length<3)return '';const now=Date.now(),drillable=state.solved.filter(id=>window.Variants?.has(id)),due=drillable.filter(id=>reviewDue(id)&&reviewDue(id)<=now).length,fresh0=drillable.filter(id=>!state.reviews[id]).length,flagged=Object.keys(state.errors).filter(openError).length;
 return `<div class="review-bar"><div><strong>Review drill</strong><p>One question with fresh numbers. ${due} due today · ${flagged} in your error notebook · ${fresh0} not yet reviewed. A pass pushes the next review further out; a miss brings it back tomorrow. A passed drill also turns a concept with all its practice done gold.</p></div><button class="secondary" id="review">${due?'Start a due drill':'Start a drill'} <span aria-hidden="true">↗</span></button></div>`}
/* Chapter bosses (expedition.js): one row in each chapter, and a "boss ready" tag on its header. */
const BOSS_NAMES=['Copper Wasp','Tide Runner','Frost Wing','Ion Manta','Prism Eye','Solar Lynx','Ember Hawk','Zenith Star'];
function bossItems(){let items=[];try{items=window.VGExpedition?.list({chapters,state})||[]}catch(e){items=[]}return chapters.map((_,i)=>items[i]||null)}
const bossName=b=>String(b?.name||window.VGExpedition?.name?.(b.i)||BOSS_NAMES[b.i%BOSS_NAMES.length]);
function bossRow(i,b){if(!b||!b.playable)return '';const name=esc(bossName(b)),st=b.cleared?'Beaten':b.ready?'Ready':'Learn every lesson here to unlock it';
 return `<div class="boss-row ${b.cleared?'is-beaten':b.ready?'is-ready':'is-locked'}"><span class="boss-mark" aria-hidden="true">${b.cleared?'✦':b.ready?'◆':'◇'}</span><p><b>Chapter boss: ${name}</b> · ${st}</p>${b.ready?`<button type="button" class="secondary" data-boss-fight="${i}" aria-haspopup="dialog">${b.cleared?'Play again':'Face '+name} <span aria-hidden="true">↗</span></button>`:''}</div>`}
/* Outside linear algebra a finished chapter's landmark is built at once. Returns the indices it just built. */
function autoBuild(){if(SP)return [];const done=new Set(state.solved),fresh=[];landmarkDefs.forEach((_,i)=>{if(!state.landmarks.includes(i)&&chapterDone(i,done)){state.landmarks.push(i);fresh.push(i)}});if(fresh.length)state.landmarks.sort((a,b)=>a-b);return fresh}
const landmarkNote=i=>SP?`: the ${landmarkDefs[i].name} blueprint is unlocked in the skill tree. `:`: the ${landmarkDefs[i].name} now stands on the ridge. `;

/* Skip-ahead check (skip.js has the rules, qa/skip.test.js the tests). A chapter that is not complete offers one fresh
   problem from every one of its learn missions: new numbers, no hints, no guided steps, one try each. Passing all of them
   marks the chapter's unsolved learn missions solved: XP and a skill point each, as for any solve, but no first-try star,
   and the stardust is paid by the collection's settle call, which never pays a mission twice. A fail changes nothing
   except a small record (state.skips) that lists the lessons to open; a new try needs one of them opened, or a new day. */
const Skip=window.VGSkip||null, skipSalt=Number.isInteger(window.VG_SEED)?0:1+Math.floor(Math.random()*1e5), skipShown=new Set();
const skipRec=i=>state.skips?.[i]||null;
/* 'off' (no skip.js), 'done' (chapter complete), 'early' (earlier chapters first), 'open', 'wait' (failed; open a lesson or come back tomorrow), 'retry'. */
function skipState(i){if(!Skip||!chapters[i])return 'off';const done0=new Set(state.solved);for(let j=0;j<i;j++)if(!(chapters[j].ids||[]).every(id=>done0.has(id)))return 'early';const st=Skip.status(chapters[i],byId,done0);if(st!=='open')return st;const rec=skipRec(i);return !rec?'open':Skip.canRetry(rec,Date.now())?'retry':'wait'}
function skipOffer(i){const st=skipState(i),rec=skipRec(i),n=chapters[i].ids.length;if(st==='off'||st==='done')return '';
 if(st==='early')return '<div class="skip-offer"><p><b>Already know this?</b> The check for this chapter opens when the chapters before it are learned or checked.</p></div>';
 const lessons=rec?`<div class="skip-miss">${rec.miss.map(id=>byId.get(id)).filter(Boolean).map(q=>`<button type="button" class="secondary skip-lesson" data-quest="${esc(q.id)}">${esc(q.topic)} <span aria-hidden="true">↗</span></button>`).join('')}</div>`:'';
 return `<div class="skip-offer"><p>${!rec?`<b>Already know this?</b> The check is one new problem from each of the ${n} lessons here. One try each, no hints. Get them all right and the chapter is marked as learned.`:st==='wait'?'<b>Check not passed yet.</b> Nothing was lost. Open one of these lessons, or come back tomorrow, and you can take the check again with new numbers.':'<b>Ready to try again.</b> The check will have new numbers. These are the lessons you missed last time.'}</p>${lessons}<button type="button" class="secondary skip-start" data-skip="${i}"${st==='wait'?' disabled':''}>${rec?'Take the check again':'Take the check'} <span aria-hidden="true">↗</span></button></div>`}
/* The problems of one check. They avoid what the player's own missions show now and what earlier checks on this page showed. */
function skipBuild(i){const avoid=new Set(skipShown);for(const id of chapters[i].ids){const b=byId.get(id);if(b&&window.Gen?.has(id))avoid.add(Gen.instance(b,state.seed,state.rolls[id]||0).prompt)}
 const items=Skip.build(chapters[i],byId,window.Gen,state.seed,{salt:skipSalt,tries:skipRec(i)?.n||0,avoid});items.forEach(it=>skipShown.add(it.prompt));return items}
/* Grades one handed-in check and changes the save. rows: the numbers read from each problem's fields. Returns the grade, or null when no check is open. */
function skipFinish(i,items,rows){const st=skipState(i);if(st!=='open'&&st!=='retry')return null;const c=chapters[i],res=Skip.grade(items,rows);
 if(!res.passed){state.skips={...(state.skips||{}),[i]:Skip.failRecord(skipRec(i),res.missed,Date.now())};save();skipResult(i,items,res,null);return res}
 const xp0=state.xp,sp0=state.points,oldRank=rank(),oldLevel=level(),fresh=c.ids.filter(id=>!state.solved.includes(id));
 /* The save is rebuilt from its list of solved missions, as it is on every load: that adds each mission's XP and skill point by the one
    rule there is, and drops the record of the failed check. Stardust is then settled at the base rates, as for past work, and today counts as a day played. */
 state=normalize({...state,solved:state.solved.concat(fresh)});
 save();const stardust=dustIn(settleDust(false,true));
 skipResult(i,items,res,{count:fresh.length,xp:state.xp-xp0,stardust,level:level()>oldLevel?level():0,rank:rank()!==oldRank?rank():''});stats();contracts?.update(content,state.solved);
 if(window.VGLife)try{VGLife.tick($('#xp'),xp0,state.xp);VGLife.tick($('#points'),sp0,state.points)}catch(e){}
 return res}
function skipResult(i,items,res,won){skipDraft=null;const c=chapters[i],out=$('#skip-result'),submit=$('#skip-submit');dc.querySelectorAll('#skip-list input').forEach(x=>x.disabled=true);if(submit)submit.disabled=true;
 items.forEach((it,k)=>{const m=dc.querySelector('#skip-mark-'+k);if(m){m.textContent=res.right[k]?'✓ Right':'To learn: '+it.topic;m.className='skip-mark '+(res.right[k]?'right':'retry')}});if(!out)return;
 const back='<button class="secondary" id="skip-back">Back to the campaign</button>',right=res.right.filter(Boolean).length;
 if(won){const n=next(),s=won.count===1?'':'s';out.innerHTML=`<section class="build-payoff skip-payoff"><div class="eyebrow">CHECK PASSED / CHAPTER ${i+1}</div><h3 tabindex="-1">${esc(c.name)} is marked as learned ✦</h3><p>${won.count} lesson${s} marked as solved · +${won.xp} XP ${SP?` · +${won.count} skill point${s}`:''}${won.stardust?` · +${won.stardust} stardust`:''}.${won.level?' Level up to '+won.level+'!':''}${won.rank?' Promoted to '+esc(won.rank)+'!':''}</p><p>A check gives no first-try stars. The practice missions for this chapter are open${landmarkDefs[i]?(SP?', and the '+esc(landmarkDefs[i].name)+' blueprint is unlocked in the skill tree':', and the '+esc(landmarkDefs[i].name)+' now stands on the ridge'):''}.</p><button class="primary" id="skip-next">${n?'Continue to '+esc(n.title):'Return to the campaign'} <span aria-hidden="true">→</span></button>${back}</section>`;
  const go=$('#skip-next');if(go)go.onclick=()=>{const q=next();dialog.close();if(q)mission(q.id);else{view='campaign';render()}}}
 else out.innerHTML=`<section class="skip-fail"><h3 tabindex="-1">${right} of ${items.length} right · ${res.missed.length} to learn</h3><p>Nothing is lost. Open a lesson below to learn it. After you open one, or tomorrow, you can take the check again with new numbers.</p><div class="skip-miss">${res.missed.map(id=>byId.get(id)).map(q=>`<button type="button" class="secondary skip-lesson" data-skip-lesson="${esc(q.id)}">${esc(q.topic)} <span aria-hidden="true">↗</span></button>`).join('')}</div>${back}</section>`;
 dc.querySelectorAll('[data-skip-lesson]').forEach(b=>b.onclick=()=>{const id=b.dataset.skipLesson;dialog.close();mission(id)});
 const home=$('#skip-back');if(home)home.onclick=()=>{view='campaign';dialog.close();render()};out.querySelector?.('h3')?.focus?.({preventScroll:true})}
function skipCheck(i){const st=skipState(i);if(st!=='open'&&st!=='retry')return;const c=chapters[i],items=skipBuild(i);
 open(`<div class="eyebrow">CHAPTER ${i+1} CHECK / ${items.length} PROBLEMS</div><h2>${esc(c.name)}: do you know it already?</h2><p class="skip-intro">One new problem from each lesson in this chapter. You get one try at each, with no hints. Get every one right and the chapter is marked as learned. If you miss any, nothing is lost: you will see which lessons to open.</p><div id="skip-list">${items.map((it,k)=>`<section class="mission-panel skip-item"><h3>${k+1} / ${items.length} · ${esc(it.topic)}</h3><p>${esc(it.prompt)}</p><div class="answer-grid">${it.answer.map((_,j)=>`<div><label for="skip-${k}-${j}">${esc(it.labels[j]||'ANSWER '+(j+1))}</label><input id="skip-${k}-${j}" type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false"></div>`).join('')}</div><p class="skip-mark" id="skip-mark-${k}"></p></section>`).join('')}</div><p class="entry-note">${entryNote} <button type="button" class="text-link" id="skip-keys" aria-pressed="false">Show the / key</button></p><div class="modal-actions"><button class="primary" id="skip-submit">Hand in my answers <span aria-hidden="true">↗</span></button></div><div class="feedback" id="skip-result" aria-live="polite"></div>`);
 const keys=$('#skip-keys');if(keys)keys.onclick=()=>{const on=keys.getAttribute?.('aria-pressed')!=='true';dc.querySelectorAll('#skip-list input').forEach(x=>x.setAttribute('inputmode',on?'text':'decimal'));keys.setAttribute?.('aria-pressed',String(on));keys.textContent=on?'Back to the number pad':'Show the / key'};
 skipDraft=()=>[...dc.querySelectorAll('#skip-list input')].some(x=>String(x.value??'').trim()!=='');
 let armed=false;$('#skip-submit').onclick=()=>{const rows=items.map((it,k)=>it.answer.map((_,j)=>readNumber(dc.querySelector(`#skip-${k}-${j}`)?.value,Skip.fits(it,j)))),empty=rows.filter(r=>r.some(x=>!Number.isFinite(x))).length;
  if(empty&&!armed){armed=true;$('#skip-result').textContent=`${empty} problem${empty===1?' has':'s have'} an empty answer, or one that is not a number. ${empty===1?'It counts':'They count'} as not known yet. Press the button again to hand in anyway.`;$('#skip-submit').innerHTML='Hand in anyway <span aria-hidden="true">↗</span>';return}
  skipFinish(i,items,rows)}}
if(window.VG_TEST)window.VG_TEST.skip={state:skipState,offer:skipOffer,build:skipBuild,finish:skipFinish,check:skipCheck,mayClose,back:()=>window.VectorGuildBack()};
/* Tap-to-define words (glossary.js): glossary terms in lesson, prompt, hint and solution text become buttons when the text is drawn. */
/* A sentence that ends in a number ("loose rivets, 1.") read like a numbered list when the next sentence followed on the same line, so the question starts a new paragraph after it (2.5.3). */
/* Maths in text (mathtext.js): VGMath.html escapes the text itself and typesets powers, roots and symbols, with a spoken
   form for screen readers. Without it the text is only escaped. */
const mt=t=>{try{if(window.VGMath&&typeof VGMath.html==='function')return VGMath.html(String(t??''))}catch(e){}return esc(t)};
const promptHTML=t=>String(t).split(/(?<=\d\.) +(?=[A-Z])/).map(x=>`<p class="prompt-part">${mt(x)}</p>`).join('');
const gloss=root=>{try{window.VGGlossary?.wrap?.(root,REALM.id)}catch(e){}};
/* Read more / Show less for clamped paragraphs (2.5.2); the button hides itself when the text already fits. */
const clampCheck=()=>{if(typeof requestAnimationFrame!=='function'||typeof getComputedStyle!=='function')return;requestAnimationFrame(()=>document.querySelectorAll('.clamp-more').forEach(b=>{const p=b.previousElementSibling;if(p&&p.clientHeight>0&&getComputedStyle(b).display!=='none'&&p.scrollHeight<=p.clientHeight+2)b.hidden=true}))};
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('.clamp-more');if(!b)return;const p=b.previousElementSibling;if(!p)return;const o=p.classList.toggle('open');b.setAttribute('aria-expanded',String(o));b.textContent=o?'Show less':'Read more'});

function treeNode(q){const ps=practiceOf(q.id);return `<button class="tree-node ${solved(q)?'mastered':available(q)?'ready':'locked'}" data-quest="${esc(q.id)}"><span>${solved(q)?'●':available(q)?'◉':'◇'} &nbsp; ${esc(q.topic)}</span><small>${(q.prereqs||[]).length?'Needs '+esc(q.prereqs.map(id=>byId.get(id)?.topic||id).join(' + ')):'Starting concept'}${ps.length&&solved(q)?` · practice ${ps.filter(solved).length} / ${ps.length}`:''}</small></button>`}
function skills(){return pageHead(C.skills.eyebrow,C.skills.title,C.skills.text)+`<div class="tree-legend"><span>● LEARNED</span><span>◉ READY</span><span>◇ LOCKED</span></div>${chapters.map((c,i)=>dropdown('skills:'+i,chapterHead(i,'skills'),`<div class="tree-chapter">${c.ids.map(id=>treeNode(byId.get(id))).join('')}</div>`)).join('')}${!F.workshop?'':`<div class="section-head"><div><div class="eyebrow">SPEND YOUR SKILL POINTS</div><h2>Workshop unlocks</h2></div></div><div class="cards">${toolDefs.map(t=>`<article class="card"><div class="symbol">${t.symbol}</div><span class="badge">${state.tools.includes(t.id)?'UNLOCKED':`${t.need} MISSIONS + ${t.cost} SP`}</span><h3 style="margin-top:14px">${t.name}</h3><p>${t.desc}</p><div class="progressbar"><span style="width:${Math.min(100,state.solved.length/t.need*100)}%"></span></div>${!state.tools.includes(t.id)?`<button class="secondary unlock" data-tool="${t.id}" ${state.solved.length<t.need||state.points<t.cost?'disabled':''}>${state.solved.length<t.need?`${state.solved.length} / ${t.need} missions`:state.points<t.cost?`Needs ${t.cost} SP`:`Unlock for ${t.cost} SP →`}</button>`:'<p style="margin-top:14px;color:var(--cyan)">Available in your workshop ↗</p>'}</article>`).join('')}</div>`}<div class="section-head"><div><div class="eyebrow">BUILD ON THE RIDGE</div><h2>Outpost landmarks</h2></div><p>${SP?`One blueprint unlocks per finished chapter. Each costs ${LANDMARK_COST} skill points and appears in your outpost.`:'Each chapter you finish builds its landmark in your outpost.'}</p></div><div class="cards">${landmarkDefs.map((l,i)=>{const owned=state.landmarks.includes(i),ready=chapterDone(i,new Set(state.solved));return `<article class="card"><div class="symbol">${owned?'✦':'◇'}</div><span class="badge">${owned?'BUILT':ready&&SP?LANDMARK_COST+' SP':'FINISH CHAPTER '+(i+1)}</span><h3 style="margin-top:14px">${esc(l.name)}</h3><p>${esc(chapters[i]?.name||'')}</p>${owned?'<p style="margin-top:14px;color:var(--cyan)">Standing on the ridge</p>':!SP?`<p class="landmark-wait">Built when chapter ${i+1} is complete.</p>`:`<button class="secondary build-landmark" data-landmark="${i}" ${!ready||state.points<LANDMARK_COST?'disabled':''}>${!ready?'Chapter '+(i+1)+' not finished':state.points<LANDMARK_COST?'Needs '+LANDMARK_COST+' SP':'Build for '+LANDMARK_COST+' SP'} <span aria-hidden="true">→</span></button>`}</article>`}).join('')}</div>`}

function workshop(){return pageHead('TOOLS','The workshop','Your field instruments live here. Unlock tools in the skill tree by completing missions and spending skill points.')+`<div class="cards">${toolDefs.map(t=>`<article class="card"><div class="symbol">${t.symbol}</div><h3>${t.name}</h3><p>${t.desc}</p>${state.tools.includes(t.id)?toolForm(t.id):'<p style="margin-top:24px;color:var(--lime)">◇ LOCKED · VISIT SKILL TREE</p>'}</article>`).join('')}</div>`}
function toolForm(id){const t=toolDefs.find(x=>x.id===id);return `<div class="tool-form" data-calc="${t.id}">${t.groups.map(([label,names,values])=>`<label>${label}</label><div class="row">${names.map((name,i)=>`<input type="text" inputmode="decimal" autocomplete="off" value="${values[i]}" aria-label="${name}">`).join('')}</div>`).join('')}<button class="secondary calculate">${t.action}</button><div class="result" aria-live="polite"></div></div>`}
function artifacts(){const groups=chapters.map((c,i)=>({c,i,list:c.ids.map(id=>byId.get(id)).filter(q=>q.artifact)})).filter(g=>g.list.length),rest=learnQuests.filter(q=>q.artifact&&!chapters.some(c=>c.ids.includes(q.id))),cur=currentChapter(),first=groups.some(g=>g.i===cur)?cur:groups[0]?.i;
 const card=q=>`<article class="card"><div class="symbol">${solved(q)?'✳':'◇'}</div><span class="badge">${solved(q)?'FOUND':'NOT FOUND YET'}</span><h3 style="margin-top:14px">${esc(q.artifact.name)}</h3><p>${esc(q.artifact.description)}</p></article>`;
 return pageHead('MILESTONES','Artifacts','Each lesson you learn adds its artifact here.')+(groups.map(g=>{const n=g.list.filter(solved).length;return dropdown('artifacts:'+g.i,{number:g.i+1,name:g.c.name,count:`${n} / ${g.list.length} acquired`,bars:[[n/g.list.length,'learn']],tone:n===g.list.length?'complete':n?'started':'',open:g.i===first,level:'h2'},`<div class="cards dd-cards">${g.list.map(card).join('')}</div>`)}).join('')+(rest.length?`<div class="cards">${rest.map(card).join('')}</div>`:'')||'<div class="cards"><p>Artifacts are being prepared for your expedition.</p></div>')}
function sourcesHTML(q){const sources=q.sources||[];return sources.length?`<div class="lesson-sources"><h4>STUDY THE SOURCE</h4>${sources.filter(x=>/^https:\/\//.test(x.url||'')).map(x=>`<p><a href="${esc(x.url)}" rel="noopener noreferrer">${esc(x.title||REALM.sourceRule.label)} ↗</a>${x.description?`<br>${esc(x.description)}`:''}</p>`).join('')}</div>`:''}
const methodHTML=(q,expanded=false)=>window.VGMethods?.panel(REALM.id,q,expanded)||'';
function teachingHTML(q,withMethod=true){let t=q.teaching;if(!t)return `<p>${mt(q.lesson)}</p>`;/* Some lessons walk through the authored numbers. When the mission on screen has other numbers, say so and show the problem those steps belong to. */
 const reference=(q.generated||!!q.parent)&&t.steps.filter(x=>/\d/.test(x)).length>=2;
 /* On a phone the full lesson is a long scroll, so everything after the intuition folds into drop-downs (2.5.1). */
 const part=(cls,label,count,body)=>`<details class="lesson-part ${cls}"><summary>${label}${count?` <span class="part-count">· ${count}</span>`:''}</summary><div class="lesson-part-body">${body}</div></details>`,src=sourcesHTML(q);
 /* The explanation paragraph is clamped to five lines on phones, with Read more (2.5.2). */
 return `<p class="clampable">${mt(t.intuition)}</p><button type="button" class="text-link clamp-more" aria-expanded="false">Read more</button>`
  +(window.VGTeaching?.picture(realmId,q)||'')
  +(withMethod?methodHTML(q):'')
  +part('lesson-steps',reference?'HOW TO THINK ABOUT IT · SHOWN FOR A REFERENCE PROBLEM':'HOW TO THINK ABOUT IT',t.steps.length+' steps',`${reference?`<p class="reference-problem"><b>Reference problem:</b> ${mt(byId.get(q.parent||q.id)?.prompt||'')}</p>`:''}<ol>${t.steps.map(x=>`<li>${mt(x)}</li>`).join('')}</ol>`)
  +part('lesson-example','WORKED EXAMPLE','different numbers',`<div class="worked-example"><p>${mt(t.example.prompt)}</p><ol>${t.example.steps.map(x=>`<li>${mt(x)}</li>`).join('')}</ol><p><b>Result:</b> ${mt(t.example.answer)}</p></div>`)
  +part('lesson-pitfalls','WATCH FOR',t.pitfalls.length+' common mistakes',`<ul>${t.pitfalls.map(x=>`<li>${mt(x)}</li>`).join('')}</ul>`)
  +(src?part('lesson-source','STUDY THE SOURCE','',src.replace('<h4>STUDY THE SOURCE</h4>','')):'')}
function notebook(){const rows=Object.entries(state.errors).sort((a,b)=>b[1].last-a[1].last);
 return `<section class="notebook" aria-label="Error notebook"><div class="eyebrow">YOUR ERROR NOTEBOOK</div><h2>Where you slipped, and why</h2>${rows.length?`<p>Every missed check is logged here with the pitfall you marked. Open entries come up first in review drills; an entry closes when you pass a drill on that concept.</p><div class="notebook-list">${rows.map(([id,e])=>{const q=byId.get(id),pits=q?.teaching?.pitfalls||[],marked=Object.entries(e.pit).sort((a,b)=>b[1]-a[1]).map(([k,c])=>pits[k]?`<li>${esc(pits[k])} <span class="nb-count">×${c}</span></li>`:'').join('');return `<article class="nb-entry ${openError(id)?'is-open':'is-closed'}"><div class="nb-head"><b>${esc(q?.topic||id)}</b><span class="badge">${openError(id)?'OPEN':'CLOSED BY REVIEW'}</span></div><p>Missed ${e.n} time${e.n===1?'':'s'}, last ${ago(e.last)}.</p>${marked?`<ul>${marked}</ul>`:'<p class="nb-none">No pitfall marked yet. After a miss, tap the one that applied.</p>'}<div class="modal-actions">${state.solved.includes(id)&&window.Variants?.has(id)?`<button class="secondary" data-drill="${esc(id)}">Drill this <span aria-hidden="true">↗</span></button>`:''}<button class="secondary" data-quest="${esc(id)}">Open mission</button></div></article>`}).join('')}</div>`:'<p>Nothing logged yet. When a check misses, the mission is recorded here together with the pitfall you mark, so you can see your own patterns.</p>'}</section>`}
function guide(){const entry=q=>`<details><summary><span class="guide-id">${learnQuests.indexOf(q)+1}</span><span><b>${esc(q.topic)}</b> <span style="color:var(--muted)"> / ${esc(q.title)}</span></span></summary><div class="guide-body">${learnPin(q.id)}${solved(q)&&window.Variants?.has(q.id)?`<button class="secondary" data-tk-drill="${esc(q.id)}">Try new numbers</button>`:''}${teachingHTML(q)}</div></details>`,rest=learnQuests.filter(q=>!chapters.some(c=>c.ids.includes(q.id)));
 return notebook()+pageHead('EVERY LESSON','Field guide',`Browse introductory missions across ${learnQuests.length} ${C.guideNoun}. Study the lesson and worked example for any mission, even before it is unlocked. ${window.CURRICULUM_SCOPE||''}`)+toolkitLink()+chapters.map((c,i)=>dropdown('guide:'+i,{number:i+1,name:c.name,blurb:c.blurb,count:`${c.ids.length} topic${c.ids.length===1?'':'s'}`,open:i===currentChapter(),level:'h2'},`<div class="guide-list">${c.ids.map(id=>entry(byId.get(id))).join('')}</div>`)).join('')+(rest.length?`<div class="guide-list">${rest.map(entry).join('')}</div>`:'')}

/* The concept chooser lists one experiment per concept: a practice mission uses its parent's and has none of its own. */
function visual(){return pageHead(C.visual.eyebrow,'Visual lab',C.visual.text)+(depotLab?depotLab.labHTML(station,rivet):rivet?.demoHTML?.()||'')+labsHTML().replace(/<option value="([^"]+)">[^<]*<\/option>/g,(m,id)=>byId.get(id)?.parent?'':m)}
function mountLabs(root,q){let off=null;for(const n of ['vector3d','graph2d','scene3d','concept']){const r=lab(n)?.mount(root,q);if(n==='scene3d'&&typeof r==='function')off=r}return off}
const stopDialogLabs=()=>{const f=dialogLabsOff;dialogLabsOff=null;try{f?.()}catch(e){}},stopPageLabs=()=>{const f=pageLabsOff;pageLabsOff=null;try{f?.()}catch(e){}try{o3()?.unmount?.()}catch(e){}};
let displayedView=view;
function render(){
 if(view!==displayedView){window.VGReading?.resetZoom?.();displayedView=view}
 stats();ddFollow();stopPageLabs();content.innerHTML=({campaign,skills,workshop,artifacts,guide,visual})[view]();content.querySelectorAll('.dd-toggle').forEach(b=>b.onclick=()=>{const open=b.getAttribute('aria-expanded')!=='true',panel=document.getElementById(b.getAttribute('aria-controls'));b.setAttribute('aria-expanded',String(open));if(panel)panel.hidden=!open;ddOpen.set(b.dataset.dd,open)});if(view==='visual'){/* The bench is per concept: a practice mission shares its parent's bench, so it is not listed again. */content.querySelectorAll('.cl-chooser option').forEach(o=>{if(byId.get(o.value)?.parent)o.remove()});pageLabsOff=mountLabs(content);if(depotLab)depotLab.mountLab(content,station,rivet,byId,window.Gen);else rivet?.mountDemo?.(content)}if(view==='campaign'){try{o3()?.mount(content,o3layout(),{onStyle:style=>{state.expedition={...state.expedition,style};save()}})}catch(e){}
 window.VGExpedition?.mount(content,bossOptions());
 contracts?.mount(content,{solvedIds:state.solved,openMission:mission});content.querySelectorAll('[data-board-mission]').forEach(b=>b.onclick=()=>mission(b.dataset.boardMission));content.querySelectorAll('[data-board-check]').forEach(b=>b.onclick=()=>commission(b.dataset.boardCheck));$('#review')?.addEventListener('click',()=>review())}content.querySelectorAll('[data-drill]').forEach(b=>b.onclick=()=>review(b.dataset.drill));content.querySelectorAll('[data-quest]').forEach(b=>b.onclick=()=>mission(b.dataset.quest));content.querySelectorAll('[data-scene]').forEach(b=>b.onclick=()=>replayScene(Number(b.dataset.scene)));content.querySelectorAll('[data-skip]').forEach(b=>b.onclick=()=>skipCheck(Number(b.dataset.skip)));if(view==='guide')gloss(content);$('#begin')?.addEventListener('click',()=>{const id=$('#begin')?.dataset?.go;let q=(id&&byId.get(id))||next()||quests[0];if(q)mission(q.id)});$('#how')?.addEventListener('click',help);content.querySelectorAll('[data-boss-fight]').forEach(b=>b.onclick=()=>window.VGExpedition?.battle(bossOptions(),Number(b.dataset.bossFight)));content.querySelectorAll('details[data-dd]').forEach(d=>d.addEventListener?.('toggle',()=>ddOpen.set(d.dataset.dd,!!d.open)));content.querySelectorAll('.unlock').forEach(b=>b.onclick=()=>{let t=toolDefs.find(x=>x.id===b.dataset.tool);if(t&&state.solved.length>=t.need&&state.points>=t.cost&&!state.tools.includes(t.id)){state.points-=t.cost;state.tools.push(t.id);save();render()}});content.querySelectorAll('.build-landmark').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.landmark);if(landmarkDefs[i]&&chapterDone(i,new Set(state.solved))&&state.points>=LANDMARK_COST&&!state.landmarks.includes(i)){state.points-=LANDMARK_COST;state.landmarks.push(i);save();render();settleDust()}});content.querySelectorAll('.calculate').forEach(b=>b.onclick=()=>calculate(b.closest('.tool-form')))}
/* Commissioning problem on the contract board: all fields must be right; the reward is paid once. */
function commission(id){const def=board?.defs.find(d=>d.id===id),out=content.querySelector(`[data-board-feedback="${id}"]`);if(!def||!out||state.contracts.includes(id)||!def.needs.every(n=>state.solved.includes(n)))return;const inputs=[...content.querySelectorAll(`[data-board-input="${id}"]`)];if(inputs.some(i=>!Number.isFinite(parseNumber(i.value)))){out.textContent='Enter a number in every field.';return}const result=board.check(id,inputs.map(i=>parseNumber(i.value)));inputs.forEach((input,i)=>input.setAttribute('aria-invalid',String(!result.checks[i])));if(!result.ok){out.textContent='Not yet. Check: '+def.labels.filter((_,i)=>!result.checks[i]).join(', ')+'. Each part uses one of the three missions.';return}state.contracts.push(id);state.points+=CONTRACT_REWARD;save();render()}
/* Workshop arithmetic, kept free of the page so it can be tested directly.
   Every "is this zero?" test is relative to the size of the numbers entered, so a system or a
   matrix with very small or very large entries is judged the same way as one with ordinary entries. */
function toolResult(kind,v){
 const g=n=>{const r=Number(Number(n).toPrecision(5));return String(Object.is(r,-0)?0:r)};
 /* Two different values must not print as the same text: add digits until they differ. */
 const pair=(x,y)=>{if(x===y)return [g(x),g(y)];for(let d=5;d<=17;d++){const a=String(Number(x.toPrecision(d))),b=String(Number(y.toPrecision(d)));if(a!==b)return [a,b]}return [String(x),String(y)]};
 const big=list=>Math.max(...list.map(Math.abs));
 if(kind==='vector'){const[a,b,c,d]=v;return `A + B = (${g(a+c)}, ${g(b+d)}) · A · B = ${g(a*c+b*d)} · |A| = ${g(Math.hypot(a,b))} · |B| = ${g(Math.hypot(c,d))}`}
 if(kind==='matrix'){const[a,b,c,d,e,f]=v,det=a*d-b*c,scale=Math.hypot(a,b)*Math.hypot(c,d);if(scale===0||Math.abs(det)<=1e-12*scale)return 'det(A) = 0. The matrix is singular; there is no unique solution.';return `det(A) = ${g(det)} · x = ${g((e*d-b*f)/det)}, y = ${g((a*f-e*c)/det)}`}
 if(kind==='solve3'){const m=v.slice(0,9),b=v.slice(9),det3=x=>x[0]*(x[4]*x[8]-x[5]*x[7])-x[1]*(x[3]*x[8]-x[5]*x[6])+x[2]*(x[3]*x[7]-x[4]*x[6]),det=det3(m),scale=Math.hypot(m[0],m[1],m[2])*Math.hypot(m[3],m[4],m[5])*Math.hypot(m[6],m[7],m[8]);
  /* |det| equals the product of the row lengths times the volume of the unit rows, so this ratio
     measures how close the rows are to dependent, whatever their overall size. */
  if(scale===0||Math.abs(det)<=1e-12*scale)return 'det(A) = 0. The matrix is singular; there is no unique solution.';
  const col=k=>m.map((x,i)=>i%3===k?b[Math.floor(i/3)]:x);return `det(A) = ${g(det)} · x = ${g(det3(col(0))/det)}, y = ${g(det3(col(1))/det)}, z = ${g(det3(col(2))/det)}`}
 if(kind==='linefit'){const xs=[v[0],v[2],v[4]],ys=[v[1],v[3],v[5]],span=Math.max(...xs)-Math.min(...xs);
  /* A unique line needs at least two different x values; "different" is judged against their size. */
  if(span<=1e-12*big(xs))return 'All three x values are equal, so no unique line exists.';
  const x0=xs[0],dx=xs.map(x=>(x-x0)/span),md=(dx[0]+dx[1]+dx[2])/3,my=(ys[0]+ys[1]+ys[2])/3,sxx=dx.reduce((n,x)=>n+(x-md)**2,0),slope=dx.reduce((n,x,i)=>n+(x-md)*(ys[i]-my),0)/sxx/span,intercept=my-slope*(x0+md*span),sse=xs.reduce((n,x,i)=>n+(ys[i]-intercept-slope*x)**2,0);
  return `y = ${g(intercept)} + ${g(slope)}·x · sum of squared residuals = ${g(sse)}`}
 if(kind==='eigen'){const[a,b,c,d]=v,s=big(v),tr=a+d,det=a*d-b*c,head=`trace = ${g(tr)} · det = ${g(det)} · `;
  if(s===0)return head+'repeated eigenvalue 0; every nonzero vector is an eigenvector.';
  /* (a−d)²+4bc is the discriminant written so that nearly equal diagonal entries do not cancel. */
  const disc=(a-d)*(a-d)+4*b*c,tol=1e-24*s*s,tiny=1e-12*s;
  if(disc<-tol)return head+`complex eigenvalues ${g(tr/2)} ± ${g(Math.sqrt(-disc)/2)}i; no real eigenvectors.`;
  const vec=l=>Math.abs(b)>tiny?[b,l-a]:Math.abs(c)>tiny?[l-d,c]:Math.abs(l-a)<=Math.abs(l-d)?[1,0]:[0,1],show=l=>'('+vec(l).map(g).join(', ')+')';
  if(disc<=tol){const l=tr/2;return Math.abs(b)<=tiny&&Math.abs(c)<=tiny?head+`repeated eigenvalue ${g(l)}; every nonzero vector is an eigenvector.`:head+`repeated eigenvalue ${g(l)} with only one independent eigenvector ${show(l)} (defective).`}
  const r=Math.sqrt(disc),l1=(tr-r)/2,l2=(tr+r)/2,[t1,t2]=pair(l1,l2);return head+`λ₁ = ${t1} with eigenvector ${show(l1)} · λ₂ = ${t2} with eigenvector ${show(l2)}`}
 const[a,b,c,d]=v,den=c*c+d*d;if(!den)return 'Projection onto the zero vector is undefined.';const k=(a*c+b*d)/den;return `Projection = (${g(k*c)}, ${g(k*d)}) · Perpendicular component = (${g(a-k*c)}, ${g(b-k*d)})`}
function calculate(form){const inputs=[...form.querySelectorAll('input')],out=form.querySelector('.result');if(inputs.some(i=>!Number.isFinite(parseNumber(i.value)))){out.textContent='Enter a number in each field. Fractions such as 3/4 work.';return}out.textContent=toolResult(form.dataset.calc,inputs.map(i=>parseNumber(i.value)))}
function bindMira(q,blindLine,autoplay){
 const button=$('#narrate'),status=$('.narration-status'),voice=$('.mb-voice');
 if(!window.MCMiraBriefing?.bind){button.hidden=true;return}
 const recorded=!blindLine&&!q.parent&&window.VG_VOICE?.[REALM.id]?.[q.id];
 const revision=/^https?:$/.test(window.location?.protocol)?'?mira=2':'';
 miraPlayer=window.MCMiraBriefing.bind({button,status,voice,realm:REALM.id,id:q.id,title:q.title,
  transcript:blindLine||Outpost.narration(q),autoplay,textOnly:!!blindLine||!!q.parent,
  src:recorded?'voice/'+REALM.id+'/'+q.id+'.m4a'+revision:null});
}
const rivet=REALM.id==='found'?window.VGRivet:null;
const depotLab=rivet&&window.VGDepot;
const stationLink=/(?:^|[?&])lab=([a-z]+)(?:&|$)/.exec(window.location?.search||'')?.[1];
const station=depotLab?.hasStation(stationLink)?stationLink:'rivets';
/* Check a resume request against the actual pack, even for an imported save.
   Reading a locked lesson never moves the bookmark. */
function rememberMission(q){
 if(!coll()||!store?.meta||!store.putMeta)return;
 const meta=store.meta();
 if(meta.resume?.realm===realmId&&meta.resume.mission===q.id)return;
 meta.resume={realm:realmId,mission:q.id};
 store.putMeta(meta);
}
function resumeFromHome(){
 const query=window.location?.search||'';
 const link=/(?:^|[?&])(mission|review)=(q[0-9]{2,4})(?:&|$)/.exec(query);
 if(!link&&!/(?:^|[?&])resume=1(?:&|$)/.test(query))return;
 /* A reload or a backup restore should land on the campaign, not reopen a dialog. */
 try{
   const url=new URL(window.location.href);
   for(const key of ['resume','mission','review'])url.searchParams.delete(key);
   window.history.replaceState(window.history.state,'',url.href);
 }catch(e){/* Some offline WebViews restrict file URL changes. */}
 // A search result may preview a locked lesson. Only solved lessons may start drills.
 if(link){
   const q=byId.get(link[2]);
   if(!q||q.parent)return;
   if(link[1]==='review'&&solved(q)&&window.Variants?.has(q.id))review(q.id);
   else mission(q.id);
   return;
 }
 const saved=store?.meta?.()?.resume, last=saved?.realm===realmId&&byId.get(saved.mission);
 const q=last&&!solved(last)&&available(last)?last:next();
 if(q)mission(q.id,true);
}
/* The mission dialog (4.4): problem first. The header names the lesson, then the title, one line of Mira's briefing
   and the problem card (picture, prompt, answers, Check and one Help button). The lesson sits in one collapsed panel
   just above the problem; a player who chose "Show the lesson first next time" (try-first.js) finds it open. */
const PRACTICE_KIND={setting:'Setting',applied:'Applied',challenge:'Challenge'};
/* Skill points are spent only in linear algebra's workshop, so only there does a solve show one. */
const showPoints=()=>!!F.workshop;
/* A small picture of the idea on the problem card: the concept picture from the bench model, drawn before any answer is
   shown (so it never gives the answer away). Missions with their own scene (the supply depot) use that instead. */
/* Better: a picture of this very question (VGPics.registerProblem, docs/PICTURES.md), from the numbers its generator drew.
   The authored mission carries no params; its numbers are the generator's canonical ones. A drawn mission without params
   (it should not happen) gets no picture of its own rather than one with the authored numbers. */
function ownPicture(q){try{const g=window.MISSION_GEN?.[q.id];if(!g||!window.VGPics?.problem)return '';const d=VGPics.problem(realmId,q.id,q.params||(q.generated?null:g.canonical),q);return d?.svg?`<figure class="problem-picture own-numbers"><div class="problem-picture-art" aria-hidden="true">${d.svg}</div><figcaption>${mt(d.say)}</figcaption></figure>`:''}catch(e){return ''}}
function problemPicture(cid,q){const own=ownPicture(q);if(own)return own;try{const model=window.EXPERIMENTS?.[cid];if(typeof model!=='function'||!window.VGPics?.draw)return '';for(const t of [3,-3,5,0]){const m=model(t);if(!m?.values?.length)continue;const d=VGPics.draw(realmId,cid,t,m.values,false);if(d?.svg)return `<figure class="problem-picture"><div class="problem-picture-art" aria-hidden="true">${d.svg}</div><figcaption>${mt(d.say)} <span class="problem-picture-note">A picture of the idea, with other numbers.</span></figcaption></figure>`}}catch(e){}return ''}
/* "3/8" typed into a numerator box fills the numerator and the denominator box after it. */
function splitFractions(inputs,labels){inputs.forEach((input,i)=>{const m=String(input.value??'').trim().replace(/[−–]/g,'-').match(/^(-?\d+)\s*\/\s*(\d+)$/),next=inputs[i+1];if(!m||!next||!/numerator/i.test(labels[i]||'')||!/denominator/i.test(labels[i+1]||''))return;const d=String(next.value??'').trim();if(d&&d!==m[2])return;input.value=m[1];next.value=m[2]})}
/* The Tune it bonus on a win card is stopped when the dialog closes. */
let tuneController=null;
/* Tune it pays TUNE_DUST stardust once per concept, ever: the collection's own record meta.tuned = { realm: [learn ids] }
   (kept by VGSave.tidyMeta like meta.bosses) stops a second payment, also across devices after an import. Returns the pay. */
const TUNE_DUST=10;
function payTune(cid){const s=store;if(!coll()||!s?.meta||!s.putMeta)return 0;try{const m=s.meta(),all=m.tuned&&typeof m.tuned==='object'&&!Array.isArray(m.tuned)?m.tuned:{},list=Array.isArray(all[realmId])?all[realmId].filter(x=>typeof x==='string'):[];if(list.includes(cid))return 0;
 m.tuned={...all,[realmId]:[...list,cid]};m.dust=(Number(m.dust)||0)+TUNE_DUST;m.earned=(Number(m.earned)||0)+TUNE_DUST;if(s.putMeta(m)!==true)return 0;const before=(Number(m.dust)||0)-TUNE_DUST;chip();if(window.VGLife)try{VGLife.tick(document.querySelector('#collection-chip .vgc-chip-dust')||document.querySelector('#collection-chip b'),before,before+TUNE_DUST)}catch(e){}return TUNE_DUST}catch(e){return 0}}
dialog.addEventListener('close',()=>{if(dialog.open)return;const t=tuneController;tuneController=null;try{t?.destroy?.()}catch(e){}/* The next dialog (settings, a drill) is named by its own label again. */try{dialog.removeAttribute?.('aria-labelledby')}catch(e){}});
function mission(id,fromHome=false){
 const base=byId.get(id);if(!base)return;const generated=!!window.Gen?.has(id);
 /* A practice mission shares its concept's lesson, bench, review drill and notebook entry (cid is the concept's id). */
 const practice=!!base.parent,concept=conceptOf(base),cid=concept.id,kind=practice?KINDS[base.kind]||['Practice','More of the same skill.']:null;
 /* A 1.3 save may carry a "revealed" flag; with generated numbers it simply becomes a new roll. */
 /* Opening a lesson that a failed skip-ahead check listed is what allows a new try (skip.js). */
 if(state.skips){let hit=false;for(const r of Object.values(state.skips))if(r&&!r.seen&&r.miss.includes(cid)){r.seen=true;hit=true}if(hit)save()}
 if(generated&&state.revealed.includes(id)){state.revealed=state.revealed.filter(x=>x!==id);nextRoll(base,instantiate(base));save()}
 const q=instantiate(base);currentMission=q;if(window.VG_TEST)window.VG_TEST.mission=q;
 const TF=window.VGTryFirst||null;let session,locked=!available(q),isDone=solved(q),revealed=state.revealed.includes(q.id),wrong=0,replayChecked=false,hint=0,guidedIndex=0,assisted=revealed||(!isDone&&(state.assisted?.includes(id)||!!state.rolls[id])),pitfallsShown=false,explained=false,helpStep=0;
 /* A practice mission logs errors under its parent, but has its own star.
    Only a real miss or help use costs it. Keep Second Look's pardon intact. */
 const starRule=()=>assisted?'The first-try ★ is no longer available for this mission.':
   'Solving on the first check with no help earns a ★. '+(lookReady()?'Second look is ready: one wrong first check will not cost the ★.':'');
 function markAssisted(persist=true){
  if(persist&&reloadIfReplaced())return;
  assisted=true;
  const rule=$('#star-rule');if(rule)rule.textContent=starRule();
  if(solved(q)||state.assisted?.includes(id))return;
  state.assisted=[...(state.assisted||[]),id];
  if(persist)save();
 }
 // A guided lab supplies the same worked information as a written step.
 // Reserve a fresh draw once, including if the learner switches help modes.
 function recordWorkedStep(){
  if(explained)return false;
  explained=true;
  if(!solved(q)&&!revealed){
   if(generated)nextRoll(base,q);
   else if(!state.revealed.includes(q.id))state.revealed.push(q.id);
   save();
  }
  return true;
 }
 function beginLab(){
  if(reloadIfReplaced())return false;
  markAssisted(false);
  recordWorkedStep();
  return true;
 }
 /* Learn first: the lesson panel opens on arrival for a player who asked for that, and for a locked mission. */
 const lessonOpen=locked||(!practice&&TF?.get(store)==='learn');let tryMode=!practice&&!lessonOpen;
 /* Second look (a figure's perk): once per mission, the first wrong check does not cost the first-try star. The collection core keeps count. */
 const lookReady=()=>{try{return coll()?.secondLookAvailable(realmId,q.id)===true}catch(e){return false}}, useLook=()=>{try{return coll()?.useSecondLook(realmId,q.id)===true}catch(e){return false}};
 /* An unsolved challenge keeps its method to itself: no concept name on the label, no briefing that walks the steps, no "also uses" line (Help and the lesson still have them). */
 const blind=practice&&base.kind==='challenge'&&!isDone&&!locked,BLIND_LINE='This one is yours to plan. Nothing here names the method, so decide how to attack it first. Help is still there if you want it.';
 /* A bench mission is played on the dial until it is solved; a replay is the written problem. */
 let bench=practice&&!isDone&&!locked&&!revealed&&isBench(base),benchWin=null;
 const label=`<div class="eyebrow mission-label" data-mission="${esc(q.id)}">${practice?`Practice · ${esc(bench?'Bench mission':PRACTICE_KIND[base.kind]||'More practice')}`:`Lesson ${learnQuests.indexOf(concept)+1}`}${blind?' · Choose your method':` · ${esc(q.topic)}`}</div>`;
 const depotHTML=locked?'':rivet?.html?.(q)||'', simHTML=locked?'':depotLab?.html(q)||'', interactive=!!(depotHTML||simHTML);
 const pref=!practice&&TF?`<label class="lesson-pref"><input type="checkbox" id="lesson-pref"${TF.get(store)==='learn'?' checked':''}> Show the lesson first next time</label>`:'';
 const lessonPanel=`<details class="lesson-review"${lessonOpen?' open':''}><summary>${practice?'Need a reminder? Read the lesson':'Need the idea first? Read the lesson'}</summary><div class="teaching">${q.teaching&&q.lesson===q.teaching.intuition?'':`<p>${mt(q.lesson)}</p>`}${teachingHTML(q,!blind)}<details class="mission-visual"><summary>Visual lab</summary>${labsHTML(practice?concept:q)}</details>${pref}${locked?'':'<button type="button" class="primary lesson-done" id="ready">Go to the problem <span aria-hidden="true">↓</span></button>'}</div></details>`;
 open(`<h2 id="mission-title" tabindex="-1">${esc(q.title)}</h2><div class="mentor-card mission-mentor">${Outpost.portrait()}<div class="mira-text"><p id="mira-brief" class="mira-line">${esc(blind?BLIND_LINE:Outpost.mentor(q))}</p><div class="mira-actions"><button type="button" class="text-link brief-more" aria-expanded="false" aria-controls="mira-brief">Read more</button><button type="button" class="secondary" id="narrate">Hear Mira</button><button type="button" class="mb-voice" hidden>Voice on</button></div><p class="narration-status" aria-live="polite"></p></div></div><div id="mission-stage" class="problem-first">${lessonPanel}${locked?`<p class="locked-note"><span aria-hidden="true">◇</span> Locked. Complete ${esc((q.prereqs||[]).map(x=>quests.find(y=>y.id===x)?.title||x).join(', '))} first. You can study this lesson now.</p>`:''}</div>`,label);
 /* The dialog is named by the mission title. */
 dialog.setAttribute?.('aria-labelledby','mission-title');
 session=missionSession;{const mb=document.getElementById('mira-brief'),more=document.querySelector('.brief-more');if(mb&&more){more.onclick=()=>{const o=mb.classList.toggle('open');more.setAttribute('aria-expanded',String(o));more.textContent=o?'Show less':'Read more'};if(typeof requestAnimationFrame==='function'&&typeof getComputedStyle==='function')requestAnimationFrame(()=>{if(getComputedStyle(more).display!=='none'&&mb.scrollHeight<=mb.clientHeight+2)more.hidden=true})}}
 bindMira(q,blind?BLIND_LINE:null,!practice&&!locked&&!isDone);
 if(!blind&&!practice){
  const screening=window.MCObservatory?.link(REALM.id,q.id,()=>{
   if(!locked&&!isDone&&!beginLab())return false;
   miraPlayer?.stop?.();
  });
  if(screening)document.querySelector('.mission-mentor')?.after(screening);
 }
 const prefBox=$('#lesson-pref');if(prefBox&&TF)prefBox.onchange=()=>TF.set(store,prefBox.checked?'learn':'try');
 const settle=()=>{gloss($('#mission-stage'));clampCheck();dc.querySelector('.lesson-review')?.addEventListener?.('toggle',clampCheck);stopDialogLabs();dialogLabsOff=mountLabs(dc,practice?concept:q)};
 if(locked){settle();$('#mission-title')?.focus?.({preventScroll:true});return}
 rememberMission(q);
 /* The problem card. A field that asks for a choice (yes or no, a code, the number of a listed option) is a row of
    buttons that type its number into a hidden box; every other field is a text box (teaching.js: VGTeaching.choices). */
 const kinds=(()=>{try{return window.VGTeaching?.choices?.(q.prompt,q.labels)||[]}catch(e){return []}})();
 const choiceOf=i=>{const c=kinds[i];return c&&c.some(([v])=>Math.abs(v-Number(q.answer[i]))<1e-9)?c:null};
 const fractionBoxes=q.labels.some(l=>/numerator|denominator/i.test(l||'')), typed=q.answer.some((_,i)=>!choiceOf(i));
 const field=i=>{const name=q.labels[i]||'Answer '+(i+1),c=choiceOf(i);if(c)return `<div class="choice-field"><span class="answer-label" id="answer-label-${i}">${mt(name)}</span><input id="answer-${i}" type="hidden" class="choice-value" value=""><div class="choice-buttons${c.length>2?' choice-list':''}" role="group" aria-labelledby="answer-label-${i}">${c.map(([v,t])=>`<button type="button" class="choice-btn" data-field="${i}" data-value="${v}" aria-pressed="false">${c.length>2?`<b class="choice-num" aria-hidden="true">${v}</b>`:''}<span>${mt(t)}</span></button>`).join('')}</div><span class="field-status" id="answer-status-${i}"></span></div>`;
  return `<div><label for="answer-${i}">${mt(name)}</label><input id="answer-${i}" type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="answer-status-${i}"><span class="field-status" id="answer-status-${i}"></span></div>`};
 if(interactive)bench=false;
 const heading=bench?'Your turn · Bench mission':practice?'Your turn · '+kind[0]:depotHTML?'Rivet shipment':simHTML?depotLab.titles[q.id]:'Your turn';
 const begin=()=>{
  $('#mission-stage').classList.toggle('has-rivet',interactive);
  $('#mission-stage').innerHTML=`${lessonPanel}<div class="mission-panel problem-card"><h3 id="objective-heading" tabindex="-1">${esc(heading)}</h3>${practice&&!blind&&q.uses&&byId.get(q.uses)?`<p class="practice-uses">This one also uses ${esc(byId.get(q.uses).topic.toLowerCase())}.</p>`:''}${bench?'<div class="bench" id="bench"><p class="bench-lead">Turn the dial until the model hits the goal, then lock it in. You have two tries.</p><div class="tune-host" id="bench-host"></div><p class="tune-result" id="bench-result" aria-live="polite"></p><div class="bench-actions"><button type="button" class="secondary" id="bench-again" hidden>Try a new goal</button><button type="button" class="text-link" id="bench-typed">Answer the written problem instead</button></div></div><div id="bench-written" hidden>':''}${interactive||blind?'':problemPicture(cid,q)}${depotHTML?rivet.shipment(q):simHTML||promptHTML(q.prompt)}<div class="answer-grid">${q.answer.map((_,i)=>field(i)).join('')}</div>${depotHTML}${typed&&!fractionBoxes?'<p class="entry-note">' + entryNote + ' <button type="button" class="text-link" id="fraction-keys" aria-pressed="false">Show the / key</button></p>':''}${dock?dock.html(q):''}${hands?.html(q)||''}<div class="modal-actions mission-actions"><button class="primary" id="submit-answer">${dock?.supported(q.id)?'Test my prediction':'Check answer'}</button><button type="button" class="secondary" id="help-btn" aria-controls="help-area">Help</button></div>${bench?'</div>':''}<div class="feedback" aria-live="polite"></div><div id="help-area" class="help-area"><div id="hints" aria-live="polite"></div><div id="guided"></div><div id="solution-ask" aria-live="polite"></div></div><div id="pitfalls"></div><div id="variant"></div><details class="reward-rules"><summary>How rewards work</summary><p>${isDone?`Practice mode · no additional XP${q.generated?' · new numbers each visit':''}`:`First solve: ${q.xp} XP${showPoints()?' + 1 skill point':''}. <span id="star-rule">${starRule()}</span> Help is always free, but when it shows an answer (a worked step or the full solution) the reward needs one more check with fresh numbers. Revealing the full solution makes this attempt practice. ${generated?'Reopening the mission afterwards gives new numbers and another chance to earn XP.':revealed?'The solution to this mission has been revealed, so the reward needs one extra check with fresh numbers.':'After a reveal, the reward needs one extra check with fresh numbers.'}`}</p></details></div>`;
  if(!locked)window.MCDiscovery?.attach?.(REALM.id,q,document.querySelector('#mission-stage .problem-card'),beginLab,blind,!isDone);
  $('#mission-title')?.focus?.({preventScroll:true});
  dialog.scrollTop=0;
  handsController=hands?.mount(dc,q)||null;
  if(bench){let goes=0,pardoned=false;const out=$('#bench-result'),again=$('#bench-again'),typedBtn=$('#bench-typed');
   const written=()=>{bench=false;const t=tuneController;tuneController=null;try{t?.destroy?.()}catch(e){}const b=$('#bench'),w=$('#bench-written');if(b)b.hidden=true;if(w)w.hidden=false;const h=$('#objective-heading');if(h)h.textContent='Your turn · '+kind[0];dc.querySelector('#mission-stage > .mission-panel > .answer-grid input, #bench-written > .answer-grid input')?.focus?.()};
   const mountBench=()=>{const host=$('#bench-host');if(!host){written();return}host.innerHTML='';if(out)out.textContent='';if(again)again.hidden=true;
    let seed=((state.seed||1)+97+state.solved.length*7919+goes*104729+(Number(state.rolls?.[base.id])||0)*15485863)%2147483647;for(const ch of cid)seed=(seed*31+ch.charCodeAt(0))%2147483647;goes++;
    let tool=null;try{tool=window.VGTune.mount(host,cid,{seed,tries:2,compact:true,realm:REALM.id,focus:false,prompt:true,
     /* A miss on the dial costs the first-try star like a wrong check, unless second look covers it. */
     onMiss:()=>{if(session!==missionSession||!bench||reloadIfReplaced())return;const kept=!pardoned&&!assisted&&!solved(q)&&useLook();if(kept)pardoned=true;else markAssisted()},
     onDone:r=>{if(session!==missionSession||!bench||solved(q)||reloadIfReplaced())return;
      if(r?.ok){/* The ★ is for locking the first goal on the first try. */if(goes>1)markAssisted(false);benchWin=r;if(!(state.tuned||[]).includes(cid))state.tuned=[...(state.tuned||[]),cid];if(typedBtn)typedBtn.hidden=true;if(out)out.textContent='Locked in!';award()}
      else{markAssisted(false);/* The answer was shown: the next visit gets another goal (a mission with fixed numbers becomes the written problem). */if(generated){nextRoll(base,q);save()}else if(!state.revealed.includes(q.id)){state.revealed.push(q.id);save()}if(out)out.textContent='Not this time. A new goal is ready.';if(again){again.hidden=false;again.focus?.()}}}})}catch(e){tool=null}
    if(!tool){written();return}const prev=tuneController;tuneController=tool;try{prev?.destroy?.()}catch(e){}};
   if(again)again.onclick=mountBench;if(typedBtn)typedBtn.onclick=written;mountBench()}
  const mainInputs=()=>[...dc.querySelectorAll('#mission-stage > .mission-panel > .answer-grid input, #bench-written > .answer-grid input')];
  const keys=$('#fraction-keys');if(keys)keys.onclick=()=>{const on=keys.getAttribute?.('aria-pressed')!=='true';mainInputs().forEach(input=>{if(input.type!=='hidden')input.setAttribute('inputmode',on?'text':'decimal')});keys.setAttribute?.('aria-pressed',String(on));keys.textContent=on?'Back to the number pad':'Show the / key';mainInputs().find(x=>x.type!=='hidden')?.focus?.()};
  const lessonDone=$('#ready');if(lessonDone)lessonDone.onclick=()=>{const lr=dc.querySelector('.lesson-review');if(lr)lr.open=false;const first=mainInputs().find(x=>x.type!=='hidden');(first||$('#objective-heading'))?.focus?.({preventScroll:true});$('#objective-heading')?.scrollIntoView?.({block:'start'})};
  dc.querySelectorAll('.choice-btn').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.field),input=$('#answer-'+i);if(!input)return;input.value=b.dataset.value;dc.querySelectorAll(`.choice-btn[data-field="${i}"]`).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));const st=$('#answer-status-'+i);if(st){st.textContent='';st.className='field-status'}});
  mainInputs().forEach(input=>input.addEventListener?.('change',()=>splitFractions(mainInputs(),q.labels)));
  flightController=dock?.mount(dc,q,{onRevise:()=>{mainInputs().forEach(input=>input.disabled=false);$('#submit-answer').disabled=false;$('#answer-0').focus()}})||null;
  /* What is typed in the answer fields, read against the wanted values (see readNumber). */
  const near=i=>x=>Math.abs(x-Number(q.answer[i]))<=(q.tolerance??.01), readMain=()=>{splitFractions(mainInputs(),q.labels);return mainInputs().map((input,i)=>readNumber(input.value,near(i)))};
  const depot=depotHTML?rivet.mount(dc,q,{inputs:mainInputs(),read:readMain,onSend:()=>$('#submit-answer').click()}):null;
  const sim=simHTML?depotLab.mount(dc,q):null;
  let trialBusy=false;
  /* New help goes into its own region and takes focus, so a screen reader reads it and a phone shows it (Codex 8). */
  const focusHelp=el=>{if(!el||typeof el.focus!=='function')return;if(window.VGReading?.start)window.VGReading.start(el);else{el.setAttribute?.('tabindex','-1');el.focus?.({preventScroll:true});el.scrollIntoView?.({block:'nearest'})}};
  /* "Let's work through this step" shows that step's answer, so after it the reward needs a check with fresh numbers, like a revealed solution. */
  const SHOWN='This step’s answer is shown, so the reward will need one check with fresh numbers.';
  function showGuide(force=false,focus=true){if(reloadIfReplaced())return;markAssisted();let box=$('#guided'),steps=q.guidance||[];if(!force&&box.innerHTML){if(focus)focusHelp(box.querySelector('h3'));return}if(!steps.length){box.innerHTML='<div class="hint" tabindex="-1">Open the lesson above and use the hints to break this problem into smaller steps.</div>';if(focus)focusHelp(box.querySelector('.hint'));return}if(guidedIndex>=steps.length){box.innerHTML='<div class="hint"><b>Guided steps complete</b><br>Nice work. Use your results to answer the problem above.</div>';if(focus)focusHelp($('#objective-heading'));return}let g=steps[guidedIndex];box.innerHTML=`<div class="guided-panel"><h3 tabindex="-1">Guided step ${guidedIndex+1} of ${steps.length}</h3><p>${mt(g.prompt)}</p><div class="answer-grid">${g.answer.map((_,i)=>`<div><label for="guided-${i}">${mt(g.labels[i]||'Answer '+(i+1))}</label><input id="guided-${i}" type="text" inputmode="decimal" autocomplete="off"></div>`).join('')}</div><div class="modal-actions"><button class="secondary" id="check-guided">Check this step <span aria-hidden="true">→</span></button><button class="secondary" id="explain-guided">Let’s work through this step</button></div><div class="guided-feedback" aria-live="polite"></div></div>`;gloss(box);if(focus)focusHelp(box.querySelector('h3'));let stepWrong=0;const explain=()=>{if(reloadIfReplaced())return;const first=recordWorkedStep();let f=box.querySelector('.guided-feedback');f.innerHTML=`<strong>Let’s work through it.</strong> ${mt(g.explanation)}${!solved(q)&&!revealed?` <span class="shown-note">${first?SHOWN:'The reward needs one check with fresh numbers.'}</span>`:''} <button class="secondary guided-next">Continue to ${guidedIndex===steps.length-1?'the problem':'the next step'} <span aria-hidden="true">→</span></button>`;f.querySelector('button').onclick=()=>{guidedIndex++;showGuide(true)}};$('#explain-guided').onclick=explain;$('#check-guided').onclick=()=>{let inputs=[...box.querySelectorAll('input')],f=box.querySelector('.guided-feedback');const fits=i=>x=>Math.abs(x-Number(g.answer[i]))<=(g.tolerance??q.tolerance??.01),typed=inputs.map((x,i)=>readNumber(x.value,fits(i)));if(typed.some(x=>!Number.isFinite(x))){f.textContent='Enter a number in each field first.';return}if(typed.every((x,i)=>fits(i)(x))){f.innerHTML=`<strong>That’s it.</strong> ${mt(g.explanation)}`;$('#check-guided').innerHTML=(guidedIndex===steps.length-1?'Finish the steps':'Next step')+' <span aria-hidden="true">→</span>';$('#check-guided').onclick=()=>{guidedIndex++;showGuide(true)}}else {stepWrong++;if(stepWrong>=2)explain();else f.textContent='You’re learning. Try this step again, or choose “Let’s work through this step” for an explanation.'}}}
  function giveHint(){if(hint>=q.hints.length||reloadIfReplaced())return;markAssisted();const n=hint++,more=hint<q.hints.length;$('#hints').insertAdjacentHTML('beforeend',`<div class="hint" id="hint-${n}"><b>Hint ${n+1}</b> · ${mt(q.hints[n])}${more?` <button type="button" class="text-link another-hint" data-hint="${n}">Another hint</button>`:''}</div>`);gloss($('#hints'));dc.querySelectorAll('.another-hint').forEach(b=>b.onclick=()=>{b.remove?.();giveHint()});focusHelp(document.getElementById?.('hint-'+n))}
  function reveal(){if(revealed||reloadIfReplaced())return;revealed=true;markAssisted(false);if(!solved(q)){if(generated){nextRoll(base,q);save()}else if(!state.revealed.includes(q.id)){state.revealed.push(q.id);save()}}$('#solution-ask').innerHTML='';$('#hints').insertAdjacentHTML('beforeend',`<div class="hint worked-solution" id="worked-solution"><b>Worked solution</b><br>${mt(q.solution)}<br><br>This is now a study attempt. ${generated?'Reopen the mission for new numbers and another chance to earn XP.':'Enter the answer, then pass one check with fresh numbers to earn the reward.'}</div>`);gloss($('#hints'));helpStep=3;const hb=$('#help-btn');if(hb){hb.textContent='Solution shown';hb.disabled=true}focusHelp(document.getElementById?.('worked-solution'))}
  function askSolution(){const box=$('#solution-ask');box.innerHTML=`<div class="hint solution-ask"><p id="solution-ask-text" tabindex="-1"><b>Show the full solution?</b> This try then becomes practice.${solved(q)?'':generated?' Reopen the mission afterwards for new numbers and the reward.':' The reward will need one check with fresh numbers.'}</p><div class="modal-actions"><button type="button" class="secondary" id="solution-btn">Show the full solution</button><button type="button" class="text-link" id="solution-no">Not yet</button></div></div>`;const yes=$('#solution-btn'),no=$('#solution-no');if(yes)yes.onclick=reveal;if(no)no.onclick=()=>{box.innerHTML='';$('#help-btn')?.focus?.()};focusHelp(document.getElementById?.('solution-ask-text'))}
  /* One Help button: each press goes one step further. First a hint, then the guided steps, then the full solution (asked first). */
  const helpButton=$('#help-btn');
  const helpText=()=>helpStep===0?'Help':helpStep===1?(q.guidance?.length?'More help: guided steps':'More help'):'Show the full solution';
  helpButton.onclick=()=>{if(helpStep===0){if(q.hints.length){giveHint();helpStep=1}else{showGuide();helpStep=2}}else if(helpStep===1){showGuide();helpStep=2}else if(helpStep===2)askSolution();if(helpStep<3)helpButton.textContent=helpText()};
  /* The older separate buttons, for callers that still address them: a hint, the guided steps, and the solution itself. */
  {const old=(sel,fn)=>{const b=$(sel);if(b&&b!==helpButton&&!b.isConnected)b.onclick=fn};old('#hint-btn',giveHint);old('#guide-btn',()=>showGuide());old('#solution-btn',reveal)}
  function assessAnswer(){if(reloadIfReplaced())return;let ins=mainInputs(),feedback=dc.querySelector('.feedback'),typed=readMain();if(typed.some(x=>!Number.isFinite(x))){feedback.textContent='Enter a number in every field.';return}let checks=typed.map((x,i)=>near(i)(x));sim?.check(checks);/* slips.js names the likely slip in each wrong field (2.8); without it, the old line. */let slips=null;try{slips=window.VGSlips?.check(typed,q.answer,q.tolerance??.01,q,realmId)||null}catch(e){}const slipLine=slips?window.VGSlips.summary(slips):'';ins.forEach((input,i)=>{let status=$(`#answer-status-${i}`);status.textContent=checks[i]?'✓ This one is right':slips?.[i]?.text||'Try this one again';status.className='field-status '+(checks[i]?'right':'retry');input.setAttribute('aria-invalid',String(!checks[i]))});if(checks.some(x=>!x)){wrong++;if(wrong===1&&!assisted&&!replayChecked)try{window.VGFeel?.miss(dc.querySelector('.answer-grid'))}catch(e){}/* This is where a wrong first check costs the first-try star, unless second look covers it. */const kept=wrong===1&&!assisted&&!solved(q)&&useLook();if(!kept)markAssisted(false);recordError(cid);if(kept){const rule=$('#star-rule');if(rule)rule.textContent=starRule()}showPitfalls();
   const coach=window.VGTeaching?.coach(realmId,q,{wrong,checks,typed,slips,error:state.errors[cid],review:state.reviews[cid]});
   const beside=tryMode&&TF?lessonBeside():'';feedback.textContent=(coach||(wrong===1?`${checks.some(Boolean)?'Good start.':'Not yet.'} ${slipLine||q.hints[0]||q.teaching?.pitfalls?.[0]||'Review the worked example and try again.'}`:`Let’s break it down together. ${slipLine?slipLine+' ':''}Use the guided step below, then return to your answer.`))+(beside?' '+beside:'')+(kept?' Second look used: this miss does not cost your first-try star. It works once in each mission.':'');if(wrong>=2){showGuide(false,false);if(helpStep<2){helpStep=2;helpButton.textContent=helpText()}}return}if(!solved(q)&&!revealed&&!explained)award();else if(revealed&&!solved(q)&&generated)feedback.textContent='Correct. This attempt is practice because the solution was revealed. Reopen the mission: it will have new numbers and another chance to earn XP.';else if(revealed&&!solved(q)){feedback.textContent='Correct. Because the solution was revealed, the reward needs one check with fresh numbers.';variantGate()}else if(explained&&!solved(q)){feedback.textContent='Correct. A step’s answer was shown, so one check with fresh numbers earns the reward.';variantGate()}else {
   // A replay's first unaided check counts once, just like a new drill.
   if(!replayChecked&&!wrong)window.VGFeel?.[assisted?'hold':'hit']($('#submit-answer'));
   replayChecked=true;
   miraPlayer?.stop();
   feedback.textContent='Correct! Practice complete.';
  }if(REALM.id==='la'&&q.id==='q29'&&solved(q)&&contracts?.challengeHTML){feedback.insertAdjacentHTML('beforeend',contracts.challengeHTML());contracts.mountChallenge(feedback,{solvedIds:state.solved,requireUnlock:true})}}
  /* Try-first mode: after a miss the lesson opens, and on a wide screen it sits beside the problem (engage.css). Returns the sentence to add once. */
  function lessonBeside(){const lr=dc.querySelector('.lesson-review'),stage=$('#mission-stage');if(!lr||lr.open)return '';
   // A stacked lesson opens above the problem on a phone. Keep the
   // current question in place, including when it reflows beside the lesson.
   const heading=$('#objective-heading'),top=heading?.getBoundingClientRect?.().top;
   lr.open=true;
   stage?.classList?.toggle?.('try-beside',true);
   if(Number.isFinite(top))dialog.scrollTop+=heading.getBoundingClientRect().top-top;
   return TF.MISS
  }
  /* After a miss, ask which listed pitfall applied. The answer is stored in the error notebook. */
  function showPitfalls(){const pits=q.teaching?.pitfalls||[],box=$('#pitfalls');if(pitfallsShown||!pits.length)return;pitfallsShown=true;box.innerHTML=`<div class="pitfall-ask"><b>Logged in your notebook</b><p>Which of these tripped you up? Tap one, or ignore this.</p>${pits.map((p,i)=>`<button type="button" class="secondary pit-chip" data-pit="${i}" aria-pressed="false">${mt(p)}</button>`).join('')}</div>`;box.querySelectorAll?.('.pit-chip').forEach(b=>b.onclick=()=>markPitfall(Number(b.dataset.pit),b))}
  function markPitfall(i,button){const e=state.errors[cid];if(!e||button?.getAttribute?.('aria-pressed')==='true')return;e.pit[i]=(e.pit[i]||0)+1;save();button?.setAttribute?.('aria-pressed','true')}
  /* The win card (4.4): one staged moment instead of a pile. A burst, "Solved", one row of reward chips and at most one
     highlighted extra, then the Tune it bonus and the way on. The full sentence stays for screen readers (and tests). */
  function award(){if(reloadIfReplaced())return;let feedback=dc.querySelector('.feedback'),xp0=state.xp,oldRank=rank(),oldLevel=level(),chapter=chapters.findIndex(c=>c.ids.includes(q.id)),star=!assisted;state.solved.push(q.id);
   if(state.assisted){state.assisted=state.assisted.filter(id=>id!==q.id);if(!state.assisted.length)delete state.assisted}
   autoBuild();state.xp+=Number(q.xp)||0;state.points++;state.revealed=state.revealed.filter(id=>id!==q.id);if(star)state.clean.push(q.id);
   miraPlayer?.stop();
   /* Spaced review: the first drill of a newly learned concept is due a day later (Codex 4). */
   if(!practice&&!state.reviews[q.id])state.reviews[q.id]={n:0,last:Date.now()};
   save();
   /* Stardust and achievements are paid here and shown on the card, not as separate toasts. */
   /* The pay is shown on the card, not in a toast. */let events=[];quietPay=true;try{events=settleDust(true)}finally{quietPay=false}const stardust=dustIn(events),achievement=events.find(e=>e?.type==='achievement');
   let chapterNow=chapter>=0&&chapterDone(chapter,new Set(state.solved));
   /* Practice left for this concept, and whether this solve was the last practice mission of a finished chapter. */
   const more=()=>practiceOf(cid).find(x=>!solved(x)&&available(x))||null,home=chapters.findIndex(c=>c.ids.includes(cid)),masteredNow=practice&&home>=0&&chapterMastered(home,new Set(state.solved));
   const up=level()>oldLevel,promoted=rank()!==oldRank;
   feedback.textContent=`Mission complete! +${q.xp} XP${showPoints()?' and +1 skill point':''}. ${star?'★ First-try solve. ':''}${up?'Level up to '+level()+'! ':''}${promoted?'Promoted to '+rank()+'! ':''}${chapterNow?'Chapter '+(chapter+1)+' complete'+(landmarkDefs[chapter]?landmarkNote(chapter):'. '):''}${masteredNow?'Chapter '+(home+1)+' mastered: every practice mission in it is solved. ':''}${q.artifact?'Artifact acquired: '+q.artifact.name+'.':''}`;stats();contracts?.update(content,state.solved);
   /* Game feel (feel.js): the sound and the combo. No floating XP: the card shows it. */
   let combo=null;try{combo=window.VGFeel?.[star?'hit':'hold']?.($('#submit-answer'),{level:up||promoted})||null;if(!practice)window.VGFeel?.play('build')}catch(e){}
   if(window.VGLife)try{VGLife.tick($('#xp'),xp0,state.xp);VGLife.tick($('#points'),state.points-1,state.points);if(stardust){const d=Number(coll()?.dust());if(Number.isFinite(d))VGLife.tick(document.querySelector('#collection-chip .vgc-chip-dust')||document.querySelector('#collection-chip b'),d-stardust,d)}}catch(e){}
   const rewards=`+${q.xp} XP${showPoints()?' · +1 skill point':''}${stardust?` · +${stardust} stardust`:''}`;
   const chips=[`<li class="win-chip chip-xp">+${Number(q.xp)||0} XP</li>`,showPoints()?'<li class="win-chip">+1 skill point</li>':'',stardust?`<li class="win-chip chip-dust"><span aria-hidden="true">✧</span> +${stardust} stardust</li>`:'',star?'<li class="win-chip chip-star"><span aria-hidden="true">★</span> First try</li>':'',combo?.n>=2?`<li class="win-chip chip-combo">Combo ×${combo.n}</li>`:'',up?`<li class="win-chip chip-level">Level ${level()}</li>`:''].join('');
   const extra=q.artifact?`New artifact: ${esc(q.artifact.name)}`:achievement?`Achievement: ${esc(achievement.name)}`:chapterNow&&!practice?`Chapter ${chapter+1} complete`:masteredNow?`Chapter ${home+1} mastered`:promoted?`Promoted to ${esc(rank())}`:'';
   const tech=!practice&&window.VGHacks?.list(realmId).find(e=>e.lesson===cid&&!window.VGHacks.get(realmId,e.id).got);
   const winScene=()=>{
     const flat=Outpost.scene(quests,state.solved,q.sector,state.landmarks);
     try{return o3()?.winPicture?.(o3layout(),flat)||flat}catch(e){return flat}
   };
   const tunable=(()=>{try{return !!window.VGTune?.can?.(cid)&&!(state.tuned||[]).includes(cid)}catch(e){return false}})();
   const card=(eyebrow,title,line,after,actions)=>`<section class="build-payoff" data-win="${esc(q.id)}" aria-labelledby="win-title"><div class="win-burst" aria-hidden="true">${'<i></i>'.repeat(12)}</div><div class="eyebrow win-eyebrow">${eyebrow}</div><h3 class="win-title" id="win-title" tabindex="-1">${title}</h3><ul class="win-chips" aria-label="Rewards">${chips}</ul>${extra?`<p class="win-extra"><span aria-hidden="true">✦</span> ${extra}</p>`:''}<p class="win-mira">${line}</p>${tech?`<div class="win-tune"><button class="secondary" id="tk-win">Try ${esc(tech.title)} →</button></div>`:tunable?'<div class="win-tune" id="win-tune"><button type="button" class="secondary tune-start" id="tune-start">Bonus: Tune it <span class="tune-pay">+10 stardust</span></button></div>':''}<div class="win-actions">${actions}</div>${after}${learnPin(cid)}</section>`;
   if(practice){const all=practiceOf(cid),target=()=>more()||next();feedback.insertAdjacentHTML('beforeend',card(`Practice complete · ${esc(PRACTICE_KIND[base.kind]||'Practice')}`,'Solved!',`${esc(M.name)}: “That is ${esc(q.topic.toLowerCase())} again, in a new place.”`,`<details class="win-more"><summary>See the worked solution</summary><p>${mt(benchSolution()||q.solution)}</p><p class="win-count">Practice for this concept: ${all.filter(solved).length} / ${all.length} · ${rewards}</p></details>`,`<button class="primary" id="next-mission">${more()?'Next practice: '+esc(more().title):next()?'Next: '+esc(next().title):'Back to the campaign'} <span aria-hidden="true">→</span></button><button class="secondary" id="see-outpost">Back to the campaign</button>`));$('#next-mission').onclick=()=>{let n=target();dialog.close();if(n)mission(n.id);else{view='campaign';render()}}}
   else{/* After a struggle the big button is the practice the campaign recommends (the same pick as the hero), not the next lesson. */const top=nextList()[0]||null,rec=fixFirst(top)?top:shaky(q.id)?more():null,fix=!!rec&&available(rec);feedback.insertAdjacentHTML('beforeend',card(`${esc(Outpost.heading(q))}`,'Solved!',`${esc(M.name)}: “${esc(Outpost.consequence(q))} Look at our outpost now!”`,`<details class="win-more"><summary>See what you built</summary>${winScene()}<p class="win-count">${learnQuests.filter(solved).length} / ${learnQuests.length} installations · ${rewards}</p></details>${sceneAfter(q,chapterNow?chapter:-1)}`,`<button class="primary" id="next-mission">${fix?'Practise this first: '+esc(rec.title):next()?'Next: '+esc(next().title):'See your completed outpost'} <span aria-hidden="true">→</span></button>${fix&&next()?`<button class="secondary" id="skip-next">Skip to: ${esc(next().title)}</button>`:''}${!fix&&more()?`<button class="secondary" id="practice-next">Practise this skill: ${esc(more().title)}</button>`:''}<button class="secondary" id="see-outpost">Visit outpost</button>`));$('#next-mission').onclick=()=>{let n=fix?rec:next();dialog.close();if(n)mission(n.id,interactive)};{const skip=$('#skip-next');if(skip)skip.onclick=()=>{let n=next();dialog.close();if(n)mission(n.id,interactive)}}const again=$('#practice-next');if(again&&more())again.onclick=()=>{let n=more();dialog.close();if(n)mission(n.id)}}
   if(chapterNow && !practice && window.VGExpedition?.list({chapters,state})[chapter]?.ready){
     const boss=document.createElement('button');
     boss.type='button';boss.className='primary';
     boss.innerHTML='Face the chapter boss <span aria-hidden="true">→</span>';
     boss.onclick=()=>window.VGExpedition.battle(bossOptions(),chapter);
     (feedback.querySelector?.('.win-actions')||feedback.querySelector?.('.build-payoff'))?.prepend?.(boss);
     window.VGRadio?.cue('unlock');
   }
   /* The screen shows the card; the sentence above is kept for screen readers only. */
   try{const t=feedback.firstChild;if(t&&t.nodeType===3&&document.createElement){const sr=document.createElement('p');sr.className='vg-sr-only';feedback.insertBefore(sr,t);sr.appendChild(t)}}catch(e){}
   if(tech)$('#tk-win').onclick=()=>toolkit(tech.id);
   const winPin=dc.querySelector('[data-tk-pin]');
   if(winPin)winPin.onclick=()=>window.VGToolkit.toggle(realmId,winPin);
   if(!practice&&o3()?.mountWin)try{winCleanup=o3().mountWin(dc,o3layout(),q.sector)}catch(e){}
   const tuneStart=$('#tune-start');if(tuneStart&&tunable)tuneStart.onclick=()=>tuneIt();
   $('#submit-answer').disabled=true;
   $('#help-btn')&&($('#help-btn').disabled=true);
   $('#see-outpost').onclick=()=>{
    view='campaign';dialog.close();
    if(practice)window.scrollTo(0,0);
    else visitOutpost=true;
   };
   if(sim){
     sim.finish();
     mainInputs().forEach(input=>input.readOnly=true);
     $('#mission-stage').classList.toggle('rivet-complete',true);
   }
   if(depot){
     depot.finish();
     $('#mission-stage').classList.toggle('rivet-complete',true);
   }
   dc.querySelectorAll('.choice-btn').forEach(b=>b.disabled=true);
   /* Bring the card into view and give it focus: it sits right under the answers, so the problem stays on screen. */
   const won=feedback.querySelector?.('.win-title');won?.focus?.({preventScroll:true});
   const still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
   feedback.querySelector?.('.build-payoff')?.scrollIntoView?.({block:'start',behavior:still?'auto':'smooth'});
  }
  /* Tune it (tune.js): an optional hands-on bonus on the concept's bench model. A pass pays stardust once per concept
     (recorded in the realm's `tuned` list, paid by the collection's settle) and extends the combo. */
  /* A bench win is explained by the model at the setting locked, not by the written problem it replaced. */
  function benchSolution(){if(!benchWin)return '';try{const r=window.EXPERIMENTS?.[cid]?.(benchWin.setting);return String(r?.formula||'')}catch(e){return ''}}
  function tuneIt(){const box=$('#win-tune');if(!box||!window.VGTune?.mount)return;box.innerHTML='<div class="tune-host" id="tune-host"></div><p class="tune-result" id="tune-result" aria-live="polite"></p>';const host=$('#tune-host'),out=$('#tune-result');
   /* The goal changes with every solve in the realm, so a second go after a miss is a new setting to find. */
   let seed=((state.seed||1)+state.solved.length*7919)%2147483647;for(const ch of cid)seed=(seed*31+ch.charCodeAt(0))%2147483647;
   let tool=null;try{tool=window.VGTune.mount(host,cid,{seed,tries:2,compact:true,realm:REALM.id,onDone:r=>{if(session!==missionSession)return;if(r?.ok){const fresh=!(state.tuned||[]).includes(cid);if(fresh){state.tuned=[...(state.tuned||[]),cid];save()}const d=fresh?payTune(cid):0;try{window.VGFeel?.hit(host)}catch(e){}out.textContent=`Locked in! ${d?`+${d} stardust. `:''}Your combo keeps going.`}else out.textContent='Not this time. The bonus comes back with your next solve on this idea.'}})}catch(e){tool=null}
   if(!tool){box.innerHTML='';return}const prev=tuneController;tuneController=tool;try{prev?.destroy?.()}catch(e){}}
  /* After a revealed solution or a shown step the typed answer proves less, so the reward depends on the same concept with new numbers. */
  function variantGate(){let box=$('#variant');if(!window.Variants?.has(cid)){award();return}activeVariant=Variants.make(cid);box.innerHTML=`<div class="guided-panel"><h3 tabindex="-1">Fresh numbers: reward check</h3><p>${mt(activeVariant.setup)}</p><p><b>${mt(activeVariant.prompt)}</b> ${esc(activeVariant.note||'Answers within 2% are accepted.')}</p><div class="answer-grid"><div><label for="variant-answer">${mt(activeVariant.label)}</label><input id="variant-answer" type="text" inputmode="decimal" autocomplete="off"></div></div><div class="modal-actions"><button class="primary" id="variant-check">Check for reward <span aria-hidden="true">↗</span></button></div><div class="guided-feedback" id="variant-feedback" aria-live="polite"></div></div>`;focusHelp(box.querySelector?.('h3'));$('#variant-check').onclick=()=>{let input=$('#variant-answer'),out=$('#variant-feedback'),gate=activeVariant,raw=readNumber(input.value,x=>Variants.check(gate,x));if(!Number.isFinite(raw)){out.textContent='Enter a number first.';return}if(Variants.check(activeVariant,raw)){box.innerHTML='';activeVariant=null;award()}else{let old=activeVariant;variantGate();$('#variant-feedback').textContent=`Not quite. For the previous numbers: ${old.formula} Try this new set.`}}}
  $('#submit-answer').onclick=async()=>{
    if(trialBusy)return;
    const inputs=mainInputs(), feedback=dc.querySelector('.feedback');
    if(inputs.length!==q.answer.length)return;
    const candidate=readMain();
    if(candidate.some(x=>!Number.isFinite(x))){
      feedback.textContent=depot?'Enter the total, then choose a shipment or type the value of the hundreds digit.':'Answer every part first. Fractions such as 7/6 work.';
      const gap=candidate.findIndex(x=>!Number.isFinite(x));(inputs[gap]?.type==='hidden'?dc.querySelector(`.choice-btn[data-field="${gap}"]`):inputs[gap])?.focus?.();return
    }
    if(!flightController){
      depot?.show(candidate);
      assessAnswer();
      return
    }
    const controller=flightController, button=$('#submit-answer');
    trialBusy=true;button.disabled=true;inputs.forEach(input=>input.disabled=true);
    feedback.textContent='Testing the current prediction before checking the mission…';
    const result=await controller.run(candidate);
    trialBusy=false;
    if(session!==missionSession||dialog.open===false)return;
    inputs.forEach(input=>input.disabled=false);button.disabled=false;
    if(!result.completed){feedback.textContent='Trial cancelled. Revise your answer, then test again.';return}
    if(readMain().some((x,i)=>x!==candidate[i])){feedback.textContent='The answer changed during the trial. Test the revised answer before submitting.';return}
    assessAnswer();
  };

 };
 /* Problem first: every open mission starts on its problem. */
 begin();settle();
}
/* Review drill: one fresh-numbers question from a solved mission. Order of choice: reviews that are
   due (most overdue first), open notebook entries, missions never reviewed, then the next one due. */
function pickReview(){const pool=state.solved.filter(id=>window.Variants?.has(id)),now=Date.now(),any=list=>list[Math.floor(Math.random()*list.length)];if(!pool.length)return null;
 const due=pool.filter(id=>reviewDue(id)&&reviewDue(id)<=now).sort((a,b)=>reviewDue(a)-reviewDue(b));if(due.length)return {id:due[0],why:'Due for review'};
 const flagged=pool.filter(openError).sort((a,b)=>state.errors[b].n-state.errors[a].n);if(flagged.length)return {id:flagged[0],why:'From your error notebook'};
 /* A concept solved with help or after two misses comes next, the most recent first (design-3). */
 const wobbly=pool.filter(shaky).sort((a,b)=>state.solved.indexOf(b)-state.solved.indexOf(a));if(wobbly.length)return {id:wobbly[0],why:'You found this one tricky'};
 const unseen=pool.filter(id=>!state.reviews[id]);if(unseen.length)return {id:any(unseen),why:'First review'};
 return {id:pool.slice().sort((a,b)=>reviewDue(a)-reviewDue(b))[0],why:'Ahead of schedule'}}
function review(forceId){const choice=typeof forceId==='string'&&state.solved.includes(forceId)&&window.Variants?.has(forceId)?{id:forceId,why:'Your choice'}:pickReview();if(!choice)return;const q=byId.get(choice.id),v=Variants.make(q.id);activeVariant=v;
 open(`<div class="eyebrow">REVIEW DRILL · ${esc(q.topic)} · ${esc(choice.why.toUpperCase())}</div><h2>${esc(q.title)}, with new numbers</h2><div class="mission-panel"><p>${esc(v.setup)}</p><p><b>${esc(v.prompt)}</b> ${esc(v.note||'Answers within 2% are accepted.')}</p><div class="answer-grid"><div><label for="review-answer">${esc(v.label)}</label><input id="review-answer" type="text" inputmode="decimal" autocomplete="off"></div></div><div class="modal-actions"><button class="primary feel-check" id="review-check">Check <span aria-hidden="true">↗</span></button><button class="secondary" id="review-lesson">Open the lesson</button><button class="secondary" id="review-next">Another drill</button></div><div class="feedback" id="review-feedback" aria-live="polite"></div><p style="font-size:12px">Drills give no XP${coll()?'; a pass on the first check gives a little stardust':''}. A pass lengthens the gap before this concept returns (1, 3, 7, 16, 35, then 90 days); a miss brings it back tomorrow and logs it in your notebook.</p></div>`);
 activeVariant=v;let settled=false,stardust=0;$('#review-check').onclick=()=>{const input=$('#review-answer'),out=$('#review-feedback'),raw=readNumber(input.value,x=>Variants.check(v,x));if(!Number.isFinite(raw)){out.textContent='Enter a number first.';return}const ok=Variants.check(v,raw);if(!settled){if(!ok)recordError(q.id);recordReview(q.id,ok);/* A drill passed on its first check pays stardust, once. */if(ok)stardust=dustIn(drillDust());
   window.VGFeel?.[ok?'hit':'miss'](ok?$('#review-check'):input);
  }settled=true;const days=REVIEW_DAYS[Math.min(Math.max(reviewCount(q.id),1),REVIEW_DAYS.length)-1];out.textContent=(ok?'Correct. ':'Not quite: '+v.label+' = '+Variants.show(v.target)+'. ')+v.formula+(ok?` Next review in ${days} day${days===1?'':'s'}.`:' Logged in your notebook; it returns tomorrow.')+(ok&&stardust?` +${stardust} stardust.`:'');out.insertAdjacentHTML?.('beforeend',methodHTML({id:q.id}));$('#review-check').disabled=true};
 $('#review-lesson').onclick=()=>mission(q.id);$('#review-next').onclick=review}

function help(){open(REALM.help)}
/* Export writes the whole 2.0 save (every realm). Import takes a 2.0 backup (every realm is replaced) or a
   1.x backup (it becomes linear algebra). The slice for this realm is checked before anything is replaced.
   Reset clears this realm only. */
/* The backup holds the expedition too when there is one (save-store.js exportBackup, 5.2). */
/* lastSkipped: why the expedition is not in the file just made (null when it is, or when there is none). A file without it
   is a map-only backup: the page says so and the backup reminder is left running (CC-07 r02). */
let lastSkipped=null;
const exportAll=()=>{const out=typeof store.exportBackup==='function'?store.exportBackup():{data:store.exportAll(),skipped:null},all=out.data;lastSkipped=out.skipped||null;all.realms[realmId]=sliceOf(state);return all};
function settings(){open(`<div class="eyebrow">SETTINGS</div><h2>Sound, vibration and saves</h2><div class="mc-audio-settings"></div>${window.VGFeel?.settingsHTML?.()||''}<p>Your progress is stored locally in this browser. Export a backup before clearing browser data or switching devices. The backup holds every realm.</p><div class="modal-actions"><button class="secondary" id="export">Export save <span aria-hidden="true">↓</span></button><button class="secondary" id="import">Import save <span aria-hidden="true">↑</span></button><input type="file" id="file" accept="application/json,.json" hidden><button class="secondary" id="reset">Reset ${esc(REALM.name.toLowerCase())} progress</button></div><div class="feedback" aria-live="polite"></div>`);window.VGFeel?.bindSettings?.(dc);window.VGRadio?.mount(dc.querySelector('.mc-audio-settings'),{settings:true});$('#export').onclick=()=>{const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(exportAll(),null,2)],{type:'application/json'}));a.href=url;a.download='mathcosmos-save.json';a.click();/* The Android app reads the file after click() returns, so the URL stays valid for a minute. */setTimeout(()=>{try{URL.revokeObjectURL(url)}catch(e){}},60000);/* The home page's backup reminder counts from here (meta.backup). */try{if(!lastSkipped&&store?.meta&&store.putMeta){const m=store.meta();m.backup={last:Date.now(),solvesSince:0};store.putMeta(m)}}catch(e){}const fb=dc.querySelector('.feedback');if(fb)fb.textContent=lastSkipped?'Saved as mathcosmos-save.json. It holds your map progress only. The expedition is not in it: '+lastSkipped.reason:'Saved as mathcosmos-save.json. Keep it somewhere safe.'};$('#import').onclick=()=>$('#file').click();$('#file').onchange=async e=>{try{const s=JSON.parse(await e.target.files[0].text()),v2=!!s&&s.v===2,mine=v2?s.realms?.[realmId]:realmId==='la'?s:null;if(mine)normalize(mine);if(!v2&&!(s&&Array.isArray(s.solved)&&Array.isArray(s.tools)))throw Error('Invalid save');if(confirm(v2?(s.genesis!==undefined?'Replace your progress in every realm, and the expedition, with this save?':'Replace your progress in every realm with this save?'):'Replace your linear algebra progress with this save?')){const r=store.importAny(s);if(!r.ok){dc.querySelector('.feedback').textContent='Not restored: '+r.error;return}const slice=store.realm(realmId);state=slice?normalize({...slice,seed:store.seed(realmId)}):fresh();park(slice);save();render();if(!v2&&realmId!=='la'){dc.querySelector('.feedback').textContent='Imported as linear algebra progress. Open linear algebra from the star map to continue it.';settleDust();return}if(r.partial&&r.message)dc.querySelector('.feedback').textContent=r.message;else dialog.close();settleDust()}}catch(err){dc.querySelector('.feedback').textContent='That file is not a MathCosmos save.'}};$('#reset').onclick=()=>{if(confirm(`Reset your ${REALM.name.toLowerCase()} progress: missions, XP, ${F.workshop?'tools, ':''}landmarks and artifacts? Other realms keep their progress. This cannot be undone.`)){parked=null;store.reset(realmId);state=fresh();save();render();dialog.close();settleDust()}}}
/* A pack without the workshop has no Workshop section; the remaining sections are renumbered. */
if(!F.workshop)document.querySelector('[data-view="workshop"]')?.remove?.();
/* The brand link and Android Back step outwards: a dialog closes, then the campaign view, then the star map. */
/* Phone navigation stays visible if the matching menu script or markup is missing. */
const menu=$('#realm-menu'), nav=$('#realm-nav');
function setMenu(expanded){
 menu?.setAttribute('aria-expanded',String(expanded));
 nav?.classList.toggle('menu-expanded',expanded);
}
function closeMenu(){
 if(menu?.getAttribute?.('aria-expanded')!=='true')return false;
 setMenu(false);menu.focus();return true
}
if(menu&&nav){
 menu.onclick=()=>setMenu(menu.getAttribute('aria-expanded')!=='true');
 nav.classList.toggle('menu-ready',true);
 document.addEventListener?.('keydown',e=>{if(e.key==='Escape'&&!dialog.open&&!e.defaultPrevented&&closeMenu())e.preventDefault()});
}
const starMap=()=>{try{
 const system=window.VGHacks?.worlds?.find(w=>w[3].includes(realmId));
 window.location.href='index.html'+(system?'#system/'+system[0]:'');
}catch(e){}};
document.querySelectorAll('.nav').forEach(b=>b.onclick=()=>{view=b.dataset.view;setMenu(false);render();window.scrollTo(0,0);content.focus({preventScroll:true})});$('.brand').onclick=e=>{e?.preventDefault?.();setMenu(false);if(view!=='campaign'){view='campaign';render();window.scrollTo?.(0,0)}else starMap()};
/* Called by the Android host on Back. It returns true while it handled something; the star map's own handler returns false to let the host exit. */
window.VectorGuildBack=()=>{if(window.MCObservatory?.back())return true;if(window.MCDiscovery?.close?.())return true;if(window.VGRadio?.back())return true;/* An open word definition closes first. */try{if(window.VGGlossary?.close?.())return true}catch(e){}if(dialog.open&&activity?.back?.())return true;if(dialog.open){if(mayClose())dialog.close();return true}if(closeMenu())return true;if(view!=='campaign'){view='campaign';render();window.scrollTo?.(0,0);return true}starMap();return true};
$('#help').onclick=help;for(const sel of ['#settings','#settings-mobile']){const b=document.querySelector(sel);if(b)b.onclick=settings}
/* The section menu (tablets) closes on a tap anywhere else. */document.addEventListener?.('click',e=>{if(menu?.getAttribute?.('aria-expanded')==='true'&&!e?.target?.closest?.('#realm-nav,#realm-menu'))setMenu(false)});
/* When the keyboard or the +/− key moves during focus, the press and release
   can hit different children. Android then targets their shared dialog for
   the click. Only dismiss a tap that started and ended on the backdrop. */
function onBackdrop(e){
 if(e.target!==dialog)return false;
 const r=dialog.getBoundingClientRect();
 return e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom;
}
let backdropPress=false;
dialog.addEventListener('pointerdown',e=>{backdropPress=onBackdrop(e)},true);
dialog.addEventListener('pointercancel',()=>{backdropPress=false});
dialog.addEventListener('click',e=>{
 const startedOutside=backdropPress;
 backdropPress=false;
 if(startedOutside&&onBackdrop(e)&&mayClose('backdrop'))dialog.close();
});
// Repeated Escapes can produce a non-cancelable dialog cancel event in Chromium.
document.addEventListener?.('keydown',e=>{
 if(e.key==='Escape'&&!e.defaultPrevented&&dialog.open&&activity?.back?.())e.preventDefault();
});
/* Escape, and the Back gesture in a browser. */dialog.addEventListener('cancel',e=>{/* glossary.js has already used this Escape to close a definition */if(e?.defaultPrevented)return;if(activity?.back?.()||!mayClose())e?.preventDefault?.()});dialog.addEventListener('close',()=>{if(dialog.open)return;stopActivity();skipDraft=null;stopDialogLabs();try{window.VGGlossary?.close?.()}catch(e){}missionSession++;flightController?.destroy();flightController=null;handsController?.destroy();handsController=null;stopMira();
 /* Re-render only when progress changed, then put focus back on the control that opened the dialog. */
 /* A finished chapter is no longer the current one, so its drop-down would close over the mission that was just solved:
    focus would have nowhere to go and the practice missions it unlocked would be out of sight. Keep it open. */
 if(dirty){dirty=false;if(returnDd)ddOpen.set(returnDd,true);render()}const back=returnKey&&document.querySelector(returnKey);returnKey=null;returnDd=null;if(visitOutpost){
   visitOutpost=false;
   const target=content.querySelector?.('.rh-pic');
   target?.querySelector?.('.op3-canvas:not([hidden]),.op3:not([hidden]) canvas')?.focus?.({preventScroll:true});
   target?.scrollIntoView({block:'start'});
 }else back?.focus?.({preventScroll:true})
});render();
/* Stardust for work already in the save (a 2.0 or 1.4.1 player's past solves, stars and chapters) is paid here, once. */
settleDust();
/* A free-play link never opens a scored lesson or changes its bookmark. */
const methodLink=/(?:^|[?&])method=(q11|q31)(?:&|$)/.exec(window.location?.search||'')?.[1];
const tourQuery=window.location?.search||'';
const hackLink=/[?&]hack=([A-Za-z0-9-]{1,40})(?:&|$)/.exec(tourQuery)?.[1];
const labRealm=/[?&]world=(chem|quantum)(?:&|$)/.exec(tourQuery)?.[1];
// A standalone lab shares the number pad with the realm page. Close to its
// departure world so Chemistry and Quantum never strand a pilot in Foundations.
if(labRealm&&hackLink&&window.VGToolkit){
 document.title=window.VGHacks.name(labRealm)+' · Mira’s Cosmos';
 dialog.addEventListener('close',()=>{if(!dialog.open)window.location.replace('index.html#planet/'+labRealm)},{once:true});
}
if(hackLink&&window.VGToolkit)toolkit(hackLink,labRealm||realmId,/[?&]recall=1(?:&|$)/.test(tourQuery));
else if(/[?&]flight=1(?:&|$)/.test(tourQuery)&&window.VGCourier){
 // Old bookmarks still open over the campaign. Closing should reveal that
 // campaign, and refreshing it should not launch Flight school again.
 document.title='Orbital Courier · Mira’s Cosmos';
 dialog.addEventListener('close',()=>{
   document.title=REALM.pageTitle;
   try{
     const url=new URL(window.location.href);
     url.searchParams.delete('flight');
     window.history.replaceState(window.history.state,'',url.href);
   }catch(e){/* Some offline WebViews restrict changes to file URLs. */}
 },{once:true});
 courier();
}
else if(REALM.id==='found' && methodLink && methodHTML(byId.get(methodLink))){
 const roots=methodLink==='q31';
 open(`<h2>${roots?'Estimate a square root':'Find a percentage'}</h2>
   <p class="mc-methods-intro">${roots?'If your guess is too high, the quotient is too low. Average them to get closer.':'Choose an example to see which mental shortcut saves the most work.'}</p>
   ${methodHTML(byId.get(methodLink),true)}
   <div class="modal-actions"><a class="secondary" href="index.html">Home</a>
   <a class="secondary" href="realm.html?realm=found&method=${roots?'q11':'q31'}">${roots?'Percentages':'Square roots'} →</a></div>`,
   '<div class="eyebrow mission-label">Quick methods</div>');
}else if(rivet&&stationLink===station){
 view='visual';render();
 content.querySelector?.(depotLab?'.mc-depot-lab':'.mc-demo')?.scrollIntoView({block:'nearest'});
}else resumeFromHome();
})();
