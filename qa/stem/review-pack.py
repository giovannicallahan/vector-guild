"""Local read-only evidence for both reviewers. No profiles, secrets or live saves."""
import sys,subprocess as sp,hashlib,zipfile
from pathlib import Path
ref=Path('../Mira-STEM')
def git(*args):return sp.check_output(['git',*args])
stage,revision=sys.argv[1:3]
sha=git('rev-parse','--verify',revision+'^{commit}').decode().strip()
# Restrict even the reference input to its original manifest.
manifest={line.split('  ',1)[1]:line.split('  ',1)[0] for line in (ref/'MANIFEST.sha256').read_text().splitlines()}
assert {f.name for f in ref.iterdir()}==set(manifest)|{'MANIFEST.sha256'}
assert all(not (ref/n).is_symlink() and hashlib.sha256((ref/n).read_bytes()).hexdigest()==v for n,v in manifest.items())
folder=Path('../reviews')/(stage+'-'+sha[:9])
folder.mkdir(parents=True,exist_ok=False)
out=folder/'Mira-STEM.zip'
with zipfile.ZipFile(out,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=2) as z:
    for f in sorted(ref.iterdir()):
        if f.is_file():z.write(f,'Mira-STEM/'+f.name)
    run=stage!='design'
    if run:
        # Filter tracked files by allowlist. Preserve relative paths and exact bytes.
        paths=['game','qa/preview-site.js','qa/stem','docs/stem','tools/build-sw.js',
            'qa/fixtures/genesis-51','qa/fixtures/genesis-51-audit','qa/voyage-packs.js',
            'qa/harness.js','qa/install.test.js','qa/save-safety.test.js','qa/save-store.test.js','qa/hacks-save.test.js',
            'qa/genesis-save-audit.test.js','qa/genesis-save-k.test.js','qa/genesis-backup.test.js',
            'qa/genesis-realm-backup.test.js','qa/genesis-host.test.js','app/src/main/java/com/vectorguild/app/MainActivity.java']
        if stage=='field-studies':
            paths+=['tools/stem/field-voice.py']
        if stage in ('restoration','statistics-swarm','field-studies'):
            paths+=['tools/voice-lines.js','tools/stem/observatory-film.py','qa/pack-list.js','qa/mira-briefing.test.js',
                'qa/mira-motion.test.js','qa/observatory.test.js','qa/offline-film.test.js','qa/voyage-voice.test.js']
        with sp.Popen(['git','archive',sha,*paths],stdout=sp.PIPE) as stream:
            import tarfile
            with tarfile.open(fileobj=stream.stdout,mode='r|') as archive:
                for obj in archive:
                    if obj.isfile():
                        assert not obj.name.endswith(('.pem','.jks','.key','.p12','.env','.keystore'))
                        z.writestr('source/'+obj.name,archive.extractfile(obj).read())
        assert stream.returncode==0
        base=git('rev-parse','c9dcb2a').decode().strip()
        for name in ['genesis/host/checkpoint.js','save-store.js','trails.js','collection/figures.js','collection/achievements.js','collection/core.js']:
            z.writestr('source/qa/fixtures/release-'+base+'/'+name,git('show',base+':game/'+name))
        z.writestr('source/qa/fixtures/release-'+base+'/README.md','Original 5.2 readers for the isolated migration tests. Revision '+base+'\n')
        z.writestr('delta.txt',git('diff','--stat','c9dcb2a',sha,'--',*paths))
        z.writestr('changes.patch',git('diff','c9dcb2a',sha,'--',*paths,':(exclude)game/sw.js'))
    for name in sys.argv[3:]:
        mobile=name.startswith('android:')
        root=Path('../android-check/evidence' if mobile else '../evidence').resolve()
        rel=Path(name[8:] if mobile else name)
        assert not rel.is_absolute() and len(rel.parts)==2 and '..' not in rel.parts
        p=root/rel
        assert p.is_file() and p.suffix=='.png' and p.resolve()==p and p.read_bytes().startswith(b'\x89PNG\r\n\x1a\n')
        z.write(p,'evidence/'+p.parent.name+'/'+p.name)
    guide={'restoration':'docs/stem/RESTORATION.md','statistics-swarm':'docs/stem/SWARM.md','field-studies':'docs/stem/FIELD.md'}.get(stage,'docs/stem/ACCEPTANCE.md')
    z.writestr('REVIEW.md','# Mira’s Cosmos · '+stage+'\n\nCommit `'+sha+'`. The design is curriculum edition 1.0.\n\n'+
        ('Extract a disposable copy. Run `cd source && node qa/preview-site.js`. Use the printed loopback address followed by `learn.html#statistics` with an empty browser profile. Fixtures and synthetic attempts live under qa/stem. The base revision is c9dcb2a. For the full build see '+guide+'. The reviewed surface includes the player, Java activity, learning data and local tests. It excludes signing credentials, personal browser profiles, emulator state and installed test tools. Read the assigned role before opening answer keys or comparison fixtures.\n\n' if run else 'Design review only. No runtime claim. Read the catalog, authoring guide and model-specific instructions.\n\n')+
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
