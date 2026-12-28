"""Audit the shipped narrations and silent reference shots. --takes verifies private provenance."""
from pathlib import Path
import json,sys,subprocess,hashlib,re
import av
import numpy as np

ROOT=Path(__file__).resolve().parents[2]
DEST=ROOT/'game/films/worlds'
TAKES=ROOT.parent/'world-voice'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
reference=sha(ROOT/'game/orbit/mira-welcome.mp4')
assert reference=='eac5c57494542d304475a87ab2a189251943fd493583eafcb29af970938ef4d9'
sys.path.insert(0,str(ROOT/'tools/voice'))
from speak import spoken

def read():
    scripts=re.findall(r'<script src="(stem/worlds/[\w-]+.js)"></script>',(ROOT/'game/learn.html').read_text())
    code="""for(const f of process.argv.slice(1))require('./game/'+f);
console.log(JSON.stringify(Object.entries(PlanetLessons).map(([id,m])=>[id,m.lines,m.clip])))"""
    modules=[s for s in scripts if s.split('/')[-1] not in ('course.js','atlas.js','progress.js','catalog.js')]
    return json.loads(subprocess.check_output(['node','-e',code,*modules],cwd=ROOT))

def audit():
    catalog=read()
    assert len(catalog)>=75 and len(catalog)%25==0
    assert {p.stem for p in DEST.glob('*.m4a')}=={k for k,_,_ in catalog}
    assert {p.stem for p in DEST.glob('*.mp4')}=={s for _,_,s in catalog if s}
    seen=set()
    output={}
    for k,lines,clip in sorted(catalog):
        assert len(lines)==len(set(lines))==4 and all(x.strip() for x in lines)
        src=DEST/(k+'.m4a')
        with av.open(str(src)) as container:
            assert len(container.streams)==len(container.streams.audio)==1
            s=container.streams.audio[0]
            assert s.codec_context.name=='aac' and s.codec_context.sample_rate==22050 and s.duration*s.time_base==16 and s.start_time==0
            data=np.concatenate([f.to_ndarray().flatten() for f in container.decode(audio=0)])
        assert 16*22050<=len(data)<16*22050+1024
        assert np.isfinite(data).all() and np.max(abs(data))<.99
        for i in range(4):
            v=np.flatnonzero(abs(data[i*88200:i*88200+88200])>.009)
            assert len(v)>3307 and v[0]>1102 and v[-1]<87100,(k,i)
        checksum=sha(src)
        assert checksum not in seen
        seen.add(checksum)
        row={'text':hashlib.sha256('\n'.join(lines).encode()).hexdigest(),'audio':checksum}
        if '--takes' in sys.argv:
            matching=[]
            for p in TAKES.glob('*/reports/'+k+'.json'):
                r=json.loads(p.read_text())
                if r['aac']!=checksum:continue
                assert r['reference']==reference and r['seconds']==16
                assert [item['text'] for item in r['cues']]==list(map(spoken,lines)),k
                assert all(item['masterMatch']>.985 and item['envelope']>.90 for item in r['cues'])
                matching.append(p)
            assert matching,k
        if clip:
            movie=DEST/(clip+'.mp4')
            with av.open(str(movie)) as video:
                assert len(video.streams)==len(video.streams.video)==1
                stream=video.streams.video[0]
                assert stream.codec_context.name=='h264' and (stream.codec_context.width,stream.codec_context.height)==(1280,720)
                assert abs(float(stream.duration*stream.time_base)-4)<.05
                frames=[f for f in video.decode(video=0)]
                assert len(frames)>=90 and frames[-1].time>3.9
            poster=DEST/(clip+'.jpg')
            with av.open(str(poster)) as img:
                f=next(img.decode(video=0))
                assert (f.width,f.height)==(1280,720)
            row.update(shot=sha(movie),poster=sha(poster))
        output[k]=row
    manifest=Path(__file__).with_name('world-media.json')
    if '--issue' in sys.argv:
        prior=json.loads(manifest.read_text()) if manifest.exists() else {}
        for k,v in prior.items():assert output[k]==v, k
        assert '--takes' in sys.argv
        manifest.write_text(json.dumps(output,indent=2)+'\n')
    assert output==json.loads(manifest.read_text())
    print(len(output),'distinct complete 16-second tracks,',len(output)*4,'spoken cues,',sum('shot' in r for r in output.values()),'silent opening shots')

if __name__=='__main__':
    if not __debug__:raise RuntimeError('Assertions required')
    audit()
