"""Offline listening comparison and independent package checks.

Set FFMPEG to an installed executable. Run with Python 3, PyAV and NumPy.
Use --build once. Existing review audio and source files are never overwritten.
Use --final after integrating Frequency, and --apk PATH for Android assets.
"""
import argparse
from collections import Counter
import hashlib
import json
import os
from pathlib import Path
import subprocess
import zipfile

import av
import numpy as np

ROOT=Path(__file__).resolve().parents[2]
GAME=ROOT/'game'
FF=os.getenv('FFMPEG','ffmpeg')
STAGE=ROOT.parent/'voice-restore'
GUARD=STAGE/'guard'
ARTIFACT=ROOT.parent/'evidence'/'Mira-listening-comparison.m4a'
WELCOME='eac5c57494542d304475a87ab2a189251943fd493583eafcb29af970938ef4d9'
LEGACY='faf588d0143a094fd35cc3a296c811a2574511e09b9504ef88ac685437cc18ac'
DEMO=[
    (0,'Welcome · original performance',GAME/'orbit/mira-welcome.mp4'),
    (10,'Telescope mirrors · earlier Mira lesson',GAME/'voice/voyages/telescopes/q01.m4a'),
    (21,'Frequency Tables · earlier Samantha',STAGE/'original/frequency.mp4'),
    (39,'Frequency Tables · restored Mira',GUARD/'tracks/frequency.wav'),
    (57,'Hint · Mira',GAME/'films/statistics/frequency-hint.m4a'),
    (63,'Recovery · Mira',GAME/'films/statistics/frequency-success.m4a'),
    (69,'Intervals · earlier Samantha',STAGE/'original/intervals.mp4'),
    (87,'Intervals · restored Mira',GAME/'films/statistics/intervals.mp4'),
]
HZ=48000
def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()

def read(p,channels=1,rate=22050):
    raw=subprocess.check_output([FF,'-v','error','-xerror','-i',p,'-map','0:a:0',
                                 '-f','f32le','-ar',str(rate),'-ac',str(channels),'pipe:1'])
    a=np.frombuffer(raw,dtype='<f4').reshape(-1,channels)
    assert a.size and np.isfinite(a).all()
    return a

def similarity(a,b):
    n=min(a.size,b.size)
    return float(np.corrcoef(a.reshape(-1)[:n],b.reshape(-1)[:n])[0,1])

def comparison(create):
    assert sha(DEMO[0][2])==WELCOME and sha(DEMO[1][2])==LEGACY
    original={d['id']:d for d in map(json.loads,(STAGE/'original.jsonl').read_text().splitlines())}
    for k in ['frequency','intervals']:
        assert sha(STAGE/'original'/(k+'.mp4'))==original[k]['sha256']
    audio=np.zeros((104*HZ,2),'<f4')
    markers=[';FFMETADATA1','title=Mira’s Cosmos · Voice comparison','comment=Local listening review only']
    ranges=[]
    for i,(start,name,p) in enumerate(DEMO):
        end=DEMO[i+1][0] if i+1<len(DEMO) else 104
        # No pitch, tempo, compression or per-track gain changes. FFmpeg
        # preserves stereo material and puts mono in the stereo center.
        y=read(p,2,HZ)[:(end-start-1)*HZ]
        a=start*HZ
        b=a+len(y)
        assert b<=(end-1)*HZ and abs(y).max()<.99
        audio[a:b]=y
        ranges.append((name,a,b,end*HZ))
        markers.extend(['[CHAPTER]','TIMEBASE=1/1000','START='+str(start*1000),'END='+str(end*1000),'title='+name])
    if create:
        meta=STAGE/'listening-chapters.txt'
        with meta.open('x') as out:
            out.write('\n'.join(markers)+'\n')
        subprocess.run([FF,'-n','-v','error','-f','f32le','-ar',str(HZ),'-ac','2','-i','pipe:0',
                        '-f','ffmetadata','-i',meta,'-map','0:a:0','-map_metadata','1','-map_chapters','1',
                        '-c:a','aac','-b:a','192k','-movflags','+faststart',ARTIFACT],input=audio.tobytes(),check=True)
    check=read(ARTIFACT,2,HZ)
    assert abs(len(check)-104*HZ)<1025 and abs(check).max()<1
    for name,a,b,end in ranges:
        r=similarity(audio[a:b],check[a:b])
        assert r>.98,(name,r)
        assert abs(check[b+2048:end-2048]).max()<.002
        print(f'{a/HZ:6.2f}–{b/HZ:6.2f}  {name}  r = {r:.5f}')
    print('Listening SHA256',sha(ARTIFACT))

def inventory():
    script="""global.window={};require('./game/films/statistics/reels.js');require('./game/films/dilution.js');
    require('./game/stem/field/credits.js');require('./game/films/mira-verified.js');
    console.log(JSON.stringify([{...window.StatisticsFilms,dilution:window.MCDilutionReel},window.MCFieldCredits,
      {...window.MCMiraVerified,...window.MCMiraFeedback}]))"""
    return json.loads(subprocess.check_output(['node','-e',script],cwd=ROOT))

def check_legacy(checkout):
    build=checkout/'build'
    for folder,base,n in [('audio','voice',788),('voyages/recordings','voice/voyages',786)]:
        verification=build/'mira'/folder/'verification.jsonl'
        items={d['name']:d for d in map(json.loads,verification.read_text().splitlines())}
        assert len(items)==n
        for name,item in items.items():
            assert item['film']==WELCOME and item['output']==sha(GAME/base/name),name
    old=list((build/'living/narration').glob('*.mp4'))
    assert len(old)==32
    for film in old:
        assert sha(film)==sha(GAME/'films'/film.name),film.name
    print('Legacy studio ledger matched 788 original lessons, 786 voyage lessons and 32 legacy MP4s.')

def final_checks(apk):
    reels,field,approved=inventory()
    assert len(reels)==106 and len(field)==6
    archived={row['id']:row for row in map(json.loads,(STAGE/'original.jsonl').read_text().splitlines())}
    ledger={row['id']:row for row in map(json.loads,(STAGE/'verified.jsonl').read_text().splitlines())}
    assert set(ledger)==set(archived)==set(reels)
    files=set()
    low=1.
    for k,r in reels.items():
        path=GAME/r['src']
        report=json.loads((GUARD/'reports'/(k+'.json')).read_text())
        assert r['seconds']==16 and [t for t,_ in r['cues']]==[0,4,8,12]
        assert [t for _,t in r['cues']]==[q['caption'] for q in report['cues']]
        assert report['welcomeSha256']==WELCOME and sha(path)!=report['sourceSha256']
        assert ledger[k]['verified'] and ledger[k]['welcomeSha256']==WELCOME
        assert sha(path)==approved[r['src']]==ledger[k]['sha256'],k
        assert archived[k]['sha256']==report['sourceSha256']==sha(STAGE/'original'/(k+'.mp4'))
        if k!='frequency':
            assert sha(path)==report['sha256']
        with av.open(str(path)) as m:
            assert len(m.streams.video)==len(m.streams.audio)==1,k
            video=m.streams.video[0]
            assert video.codec_context.name=='h264' and video.frames==384 and video.average_rate==24,k
            assert abs(float(video.duration*video.time_base)-16)<.005,k
            assert m.streams.audio[0].codec_context.name=='aac'
            assert abs(float(m.streams.audio[0].duration*m.streams.audio[0].time_base)-16)<.06,k
        y=read(path)
        raw=GUARD/'tracks'/(k+'.wav')
        assert sha(raw)==report['trackSha256']==ledger[k]['trackSha256']
        x=read(raw)
        assert abs(len(y)-len(x))<.07*22050
        assert abs(y).max()<1
        if k=='frequency':
            print('Frequency Tables decoded AAC correlation',similarity(y,x))
        for t,_ in r['cues']:
            part=slice(t*22050,(t+4)*22050)
            corr=similarity(x[part],y[part])
            assert corr>.96,(k,t,corr)
            low=min(low,corr)
        files.update([path,GAME/r['poster'],*(GAME/item for item in r['stills'])])
    for k in ['frequency-hint','frequency-success']:
        p=GAME/'films/statistics'/(k+'.m4a')
        assert approved[str(p.relative_to(GAME))]==sha(p)
        assert similarity(read(p),read(GUARD/'tracks'/(k+'.wav')))>.98,k
        files.add(p)
    for f in field:
        p=GAME/f['path']
        assert f['license'] in ['CC BY 4.0','CC0 1.0'] and f['url'].startswith('https://freesound.org/')
        assert abs(20*np.log10(abs(read(p,rate=48000)).max())+4)<.05
        files.add(p)
    files.update([GAME/'films/statistics/reels.js',GAME/'films/dilution.js',GAME/'stem/field/credits.js',
                  GAME/'films/mira-verified.js',GAME/'orbit/mira-welcome.mp4'])
    files.update((GAME/'voice').rglob('*.m4a'))
    files.update((GAME/'films').glob('*.mp4'))
    assert all(p.is_file() for p in files)
    print('106 films, 424 captions, 2 feedback clips and 6 field recordings. Lowest cue similarity',low)
    if apk:
        with zipfile.ZipFile(apk) as package:
            counts=Counter(package.namelist())
            assert all(not name.endswith(('.pth','.onnx','.aiff')) and 'Mira-listening-comparison' not in name for name in counts)
            for path in sorted(files):
                name='assets/'+str(path.relative_to(ROOT))
                assert counts[name]==1,(name,counts[name])
                assert hashlib.sha256(package.read(name)).hexdigest()==sha(path),name
            index=apk.with_name('build.json')
            if index.is_file():
                build=json.loads(index.read_text())
                assert build['apk']==sha(apk)
                actual={name for name in counts if name.startswith('assets/game/') and not name.endswith('/')}
                assert set(build['assets'])==actual
                for name in sorted(actual):
                    path=ROOT/name.removeprefix('assets/')
                    assert path.resolve().is_relative_to(GAME) and counts[name]==1
                    assert hashlib.sha256(package.read(name)).hexdigest()==build['assets'][name]==sha(path),name
                print('Matched all',len(actual),'app assets to the debug build list and game tree.')
        print('Matched',len(files),'packaged assets by SHA256 in',apk.name)

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--build',action='store_true')
    ap.add_argument('--final',action='store_true')
    ap.add_argument('--apk',type=Path)
    ap.add_argument('--legacy',type=Path,help='Original local production checkout with build logs')
    opts=ap.parse_args()
    comparison(opts.build)
    if opts.legacy:
        check_legacy(opts.legacy)
    if opts.final or opts.apk:
        final_checks(opts.apk)
