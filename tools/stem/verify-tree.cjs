/* Make a clean local test copy from the Git index. Reuse file extents where
   the filesystem supports it. No shared inodes or changes to earlier runs.
   From the Git root run node tools/stem/verify-tree.cjs DEST [PREVIOUS].
   DEST must be an empty directory. PREVIOUS contains a prior source and old. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto'),assert=require('node:assert/strict');
const git=(...a)=>execFileSync('git',a,{maxBuffer:128*1024*1024});
const algo=git('rev-parse','--show-object-format').toString().trim();
assert.ok(['sha1','sha256'].includes(algo));
const hash=b=>createHash(algo).update('blob '+b.length+'\0').update(b).digest('hex');
const args=process.argv.slice(2);
assert.ok(args.length===1||args.length===2);
const dir=fs.realpathSync(args[0]),prior=args[1]?fs.realpathSync(args[1]):null;
assert.equal(fs.readdirSync(dir).length,0,'Use a new empty directory');
assert.notEqual(dir,prior);
fs.mkdirSync(path.join(dir,'evidence'));
const counts={cloned:0,clonedBytes:0,written:0,writtenBytes:0};
function readRegular(file){
 const stat=fs.lstatSync(file,{throwIfNoEntry:false});
 if(!stat?.isFile()||fs.realpathSync(file)!==file)return;
 return fs.readFileSync(file);
}
// Node's clone flag is unavailable on some Darwin builds. Use the native
// exclusive clone operation in one subprocess for the whole verified list.
const nativeClone=String.raw`
import ctypes, errno, json, os, shutil, sys
api=ctypes.CDLL(None,use_errno=True).clonefile
api.argtypes=(ctypes.c_char_p,ctypes.c_char_p,ctypes.c_uint)
copied=[]
for i,(a,b) in enumerate(json.load(sys.stdin)):
    if api(os.fsencode(a),os.fsencode(b),0):
        code=ctypes.get_errno()
        if code not in (errno.EXDEV,errno.ENOTSUP,errno.ENOSYS):
            raise OSError(code,os.strerror(code),b)
        with open(a,'rb') as src,open(b,'xb') as dest:
            shutil.copyfileobj(src,dest)
        copied.append(i)
print(json.dumps(copied))
`;
function tree(name,list){
 const batch=[];
 const root=path.join(dir,name);
 fs.mkdirSync(root);
 for(const row of list.toString('utf8').split('\0').filter(Boolean)){
   const tab=row.indexOf('\t');assert.ok(tab>0);
   const [mode,id,stage]=row.slice(0,tab).split(' '),file=row.slice(tab+1);
   assert.ok(['100644','100755'].includes(mode)&&(!stage||stage==='0'),'Unmerged or unsupported entry '+file);
   const dest=path.resolve(root,file);
   assert.ok(dest.startsWith(root+path.sep));
   fs.mkdirSync(path.dirname(dest),{recursive:true});
   const previous=prior&&path.join(prior,name,file);
   let data=previous&&readRegular(previous),cloned=false;
   if(data&&hash(data)===id){
     if(process.platform==='darwin'){
       batch.push({previous,dest,mode,id});
       continue;
     }
     try{
       fs.copyFileSync(previous,dest,fs.constants.COPYFILE_EXCL|fs.constants.COPYFILE_FICLONE_FORCE);
       assert.notEqual(fs.statSync(previous).ino,fs.statSync(dest).ino);
       counts.cloned++;counts.clonedBytes+=data.length;cloned=true;
     }catch(e){
       if(!['ENOSYS','ENOTSUP','EINVAL','EXDEV','EOPNOTSUPP'].includes(e.code)||fs.existsSync(dest))throw e;
     }
   }else{
     data=name==='source'?readRegular(path.resolve(file)):null;
     if(!data||hash(data)!==id)data=git('cat-file','blob',id);
   }
   if(!cloned){
     fs.writeFileSync(dest,data,{flag:'wx'});
     counts.written++;counts.writtenBytes+=data.length;
   }
   fs.chmodSync(dest,mode==='100755'?0o755:0o644);
   assert.equal(hash(fs.readFileSync(dest)),id,'Mismatch in '+file);
 }
 if(batch.length){
   const input=JSON.stringify(batch.map(({previous,dest})=>[previous,dest]));
   const copies=new Set(JSON.parse(execFileSync('python3',['-B','-c',nativeClone],{input})));
   for(const [j,{previous,dest,mode,id}] of batch.entries()){
     const info=fs.statSync(dest);
     assert.notEqual(fs.statSync(previous).ino,info.ino);
     if(copies.has(j)){counts.written++;counts.writtenBytes+=info.size}
     else {counts.cloned++;counts.clonedBytes+=info.size}
     fs.chmodSync(dest,mode==='100755'?0o755:0o644);
     assert.equal(hash(fs.readFileSync(dest)),id,'Bad clone '+dest);
   }
 }
}
tree('old',git('ls-tree','-rz','--format=%(objectmode) %(objectname)%x09%(path)','c76225a4b','--','game','qa/preview-site.js'));
tree('source',git('ls-files','--stage','-z'));
fs.writeFileSync(path.join(dir,'evidence','snapshot.json'),JSON.stringify(counts,null,2),{flag:'wx'});
console.log('Verified both Git trees',counts);
