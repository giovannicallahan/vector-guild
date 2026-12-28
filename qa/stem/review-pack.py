"""Local read-only evidence for both reviewers. No profiles, secrets or live saves."""
import sys,stat,subprocess as sp,shutil,hashlib,zipfile
from pathlib import Path
ref=Path('../Mira-STEM')
def git(*args):return sp.check_output(['git',*args])
stage,revision=sys.argv[1:3]
sha=git('rev-parse','--verify',revision+'^{commit}').decode().strip()
folder=Path('../reviews')/(stage+'-'+sha[:9])
folder.mkdir(parents=True,exist_ok=False)
out=folder/'Mira-STEM.zip'
with zipfile.ZipFile(out,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=2) as z:
    for f in sorted(ref.iterdir()):
        if f.is_file():z.write(f,'Mira-STEM/'+f.name)
    run=stage!='design'
    if run:
        # Filter tracked files by allowlist. Preserve relative paths and exact bytes.
        paths=['game','qa/preview-site.js','qa/stem','docs/stem','tools/build-sw.js']
        with sp.Popen(['git','archive',sha,*paths],stdout=sp.PIPE) as stream:
            import tarfile
            with tarfile.open(fileobj=stream.stdout,mode='r|') as archive:
                for obj in archive:
                    if obj.isfile():
                        assert not obj.name.endswith(('.pem','.jks','.key','.p12','.env','.keystore'))
                        z.writestr('source/'+obj.name,archive.extractfile(obj).read())
        assert stream.returncode==0
        z.writestr('delta.txt',git('diff','--stat','c9dcb2a',sha,'--',*paths))
        z.writestr('changes.patch',git('diff','c9dcb2a',sha,'--',*paths,':(exclude)game/sw.js'))
    for name in sys.argv[3:]:
        p=Path('../evidence')/name
        assert p.is_file() and p.suffix in ['.png','.txt','.md','.csv'] and '..' not in Path(name).parts
        z.write(p,'evidence/'+p.parent.name+'/'+p.name)
    z.writestr('REVIEW.md','# Mira’s Cosmos · '+stage+'\n\nCommit `'+sha+'`. The design is curriculum edition 1.0.\n\n'+
        ('Extract a disposable copy. Run `cd source && node qa/preview-site.js`. Use the printed loopback address followed by `learn.html#statistics` with an empty browser profile. Fixtures and synthetic attempts live under qa/stem. The base revision is c9dcb2a.\n\n' if run else 'Design review only. No runtime claim. Read the catalog, authoring guide and model-specific instructions.\n\n')+
        'Use the assigned brief only. Record actual model, findings, counterexamples and gaps independently. Never send data, change files or publish. Local access remains with Shifu. Both reviews are pending.\n')
with out.open('rb') as f:
    digest=hashlib.sha256()
    for b in iter(lambda:f.read(1024*1024),b''):digest.update(b)
(folder/'HASH.txt').write_text(digest.hexdigest()+'  Mira-STEM.zip\n')
for name in ['OPUS','ANTIGRAVITY']:
    report=folder/(name+'-PENDING.md')
    report.write_text('Pending independent review · '+sha+'\n\n'+(ref/'REVIEW-REPORT.md').read_text())
out.chmod(0o444)
with zipfile.ZipFile(out) as z:
    assert z.testzip() is None
    print(stage,sha,len(z.namelist()),'files, verified',out)
