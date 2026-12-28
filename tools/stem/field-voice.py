#!/usr/bin/env python3
"""Local production of four-cue lessons. Never takes arbitrary audio input.
Keep every take in its own new directory under ../field-voice. See docs/stem/field-voice.md.
"""
import argparse
import json
import os
from pathlib import Path
import re
import runpy
import subprocess
import sys
import wave

if not __debug__:
    raise RuntimeError("Do not disable QA assertions")
ROOT = Path(__file__).resolve().parents[2]
GAME = ROOT/'game'
WORK = ROOT.parent/'field-voice'
LEGACY = runpy.run_path(str(ROOT/'qa/stem/voice-production.py'))
from speak import spoken
sha = LEGACY['digest']
welcome = LEGACY['WELCOME']
hz = 22050

def catalog():
    js = (GAME/'stem/field/voice.js').read_text()
    index = json.loads(js.split('window.FieldVoice = ',1)[1].strip().removesuffix(';'))
    assert index
    for key, rows in index.items():
        assert re.fullmatch(r'M(?:0[1-9]|1\d|2[01])', key)
        assert len(rows)==4 and all(t.strip() and spoken(t)==t for t in rows)
    return index

def baseline():
    guard = ROOT.parent/'voice-restore/guard'
    known = {
        welcome: LEGACY['REFERENCE'],
        GAME/'films/statistics/binomial.mp4': 'f45dabb2d904c10d5e225ede096896b07e99ef183601f4f838c46f7a0bf95af7',
        guard/'performance/binomial/q01.wav': '5136a7a447a6e3faeb1a7d5f8ca8c9bbb54524dc6c937677a80899ec74ecd0e7',
        guard/'base/binomial/q01.m4a': 'd096b4ab997cc61ec6d47e9994cf24d54020aa784489c72a9048ea7711814f1b',
        guard/'revoiced/binomial/q01.m4a': '85bf417579259c25a97d09a7c448927643597e8ec79675b88f57579df027be85',
        ROOT/'tools/voice/retimbre.py': 'dd663d719acb5cf647a15bccd57a2b00ccb08cfd3d7810cc0fa5f789ba4e3571',
    }
    for p,digest in known.items():
        assert sha(p)==digest, p

def ledger(p):
    rows = list(map(json.loads,p.read_text().splitlines())) if p.exists() else []
    unique = {r['name']:r for r in rows}
    assert len(unique)==len(rows),p
    return unique

def make_sources(stage, lessons):
    # Reuse both passes of the established production script. The second
    # reads the first WAV and adds 150 ms of guard silence at either end.
    for sub,src in [(stage/'clean',None),(stage,stage/'clean')]:
        sub.mkdir(exist_ok=True, parents=True)
        existing = ledger(sub/'performances.jsonl')
        for key in lessons:
            for i in range(1,5):
                name = f'{key}/q{i:02}'
                if name not in existing:
                    assert not (sub/'performance'/(name+'.wav')).exists(), 'Use a fresh take after interruption'
                    assert not (sub/'base'/(name+'.m4a')).exists(), 'Use a fresh take after interruption'
        reels={k:{'cues':list(zip((0,4,8,12),v))} for k,v in lessons.items()}
        LEGACY['synthesize'](sub,reels,src)

def verify_inputs(stage, lessons):
    clean=ledger(stage/'clean/performances.jsonl')
    guarded=ledger(stage/'performances.jsonl')
    for key,text in lessons.items():
        for cue,line in enumerate(text,1):
            name=f'{key}/q{cue:02}'
            assert guarded[name]['script']==clean[name]['script']==line
            assert guarded[name]['rate']==clean[name]['rate']==24000
            assert guarded[name]['wav']==clean[name]['wav']
            for sub,record in [(stage,guarded[name]),(stage/'clean',clean[name])]:
                assert sha(sub/'performance'/(name+'.wav'))==record['wav']
                assert sha(sub/'base'/(name+'.m4a'))==record['m4a']
            assert guarded[name]['m4a']!=clean[name]['m4a']
    return guarded

def convert(stage, lessons, device):
    source=verify_inputs(stage,lessons)
    model=Path(os.environ['MODEL']).resolve()
    assert sha(model/'OpenVoice/openvoice/models.py')=='54f9e8284a0e9a89c75cb3163d2694cf34d90a5d05cfbcbf12ccd4f0b1ba2dc8'
    previous=ledger(stage/'revoiced/verification.jsonl')
    args=[]
    for key in lessons:
        for cue in range(1,5):
            name=f'{key}/q{cue:02}'
            converted=stage/'revoiced'/(name+'.m4a')
            prior=previous.get(name+'.m4a')
            if prior:
                assert sha(converted)==prior['output'] and source[name]['m4a']==prior['input']
                assert prior['film']==sha(welcome)
                continue
            assert not converted.exists() and not converted.with_suffix('.part').exists()
            args.extend(['--lesson',name])
    if not args:
        return
    # retimbre.py also checks the V2 converter and configuration digests.
    env=dict(os.environ,PYTHONPATH=str(model/'OpenVoice'),PYTHONDONTWRITEBYTECODE='1')
    # The converter sorts inputs alphabetically. Keep the requested lesson order.
    for key in lessons:
        batch=[a for pair in zip(args[::2],args[1::2]) if pair[1].startswith(key+'/') for a in pair]
        if batch:
            subprocess.run([sys.executable,'-B',ROOT/'tools/voice/retimbre.py','--model',model,'--device',device,
                            '--input',stage/'base','--output',stage/'revoiced','--film',welcome,*batch],env=env,check=True)


def decode(p, exact=False):
    import av
    import numpy as np
    with av.open(str(p)) as f:
        assert len(f.streams)==len(f.streams.audio)==1
        stream=f.streams.audio[0]
        codec=stream.codec_context
        assert codec.name=='aac' and codec.sample_rate==hz and codec.channels==1
        if exact:
            assert stream.start_time==0 and stream.time_base*stream.duration==16
        return np.concatenate([frame.to_ndarray().reshape(-1) for frame in f.decode(audio=0)]).astype('<f4')

def master(stage,lessons,action):
    import numpy as np
    ff=os.environ['FFMPEG']
    source=verify_inputs(stage,lessons)
    converted=ledger(stage/'revoiced/verification.jsonl')
    for key,text in lessons.items():
        # Rebuild the PCM from preserved conversions for all checks, even
        # when the encoded master already exists. Do not reconvert anything.
        master=np.zeros(16*hz,dtype='<f4')
        cues=[]
        for i,line in enumerate(text):
            name=f'{key}/q{i+1:02}'
            stamp=converted[name+'.m4a']
            path=stage/'revoiced'/(name+'.m4a')
            assert stamp['film']==sha(welcome)
            assert stamp['input']==source[name]['m4a'] and stamp['output']==sha(path)
            assert stamp['output']!=stamp['input']
            assert stamp['envelope']>.90 and abs(stamp['delta_ms'])<60
            y=decode(path)
            voiced=np.flatnonzero(abs(y)>.004)
            y=y[max(0,voiced[0]-1150):voiced[-1]+2000].copy()
            # Rewrite a long line instead of squeezing speech to fit.
            assert hz*.45<len(y)<=hz*3.8,(name,len(y)/hz)
            y*=min(.102/np.sqrt(np.mean(y*y)),.82/np.max(abs(y)))
            y[:150]*=np.linspace(0,1,150)
            y[-300:]*=np.linspace(1,0,300)
            onset=int((i*4+.075)*hz)
            master[onset:onset+len(y)]=y
            cues.append(dict(text=line,wav=source[name]['wav'],base=stamp['input'],
                             matched=stamp['output'],envelope=stamp['envelope'],slot=i*4))
        wav=stage/'tracks'/(key+'.wav')
        m4a=stage/'tracks'/(key+'.m4a')
        report=stage/'reports'/(key+'.json')
        pcm=(master*32767).round().astype('<i2').tobytes()
        if action=='master':
            wav.parent.mkdir(exist_ok=True)
            report.parent.mkdir(exist_ok=True)
            if not wav.exists():
                with wav.open('xb') as stream:
                    with wave.open(stream,'wb') as out:
                        out.setparams((1,2,hz,len(master),'NONE','not compressed'))
                        out.writeframes(pcm)
        with wave.open(str(wav),'rb') as f:
            assert (f.getnchannels(),f.getsampwidth(),f.getframerate(),f.getnframes())==(1,2,hz,16*hz)
            assert f.readframes(16*hz)==pcm
        if action=='master' and not m4a.exists():
            subprocess.run([ff,'-n','-nostdin','-v','error','-i',wav,'-map','0:a:0','-c:a','aac',
                            '-b:a','64k','-metadata:s:a:0','language=eng','-movflags','+faststart',m4a],check=True)
        decoded=decode(m4a,True)
        assert len(master)<=len(decoded)<len(master)+1024
        assert np.isfinite(decoded).all() and np.max(abs(decoded))<.99
        for i,cue in enumerate(cues):
            a,b=i*4*hz,(i+1)*4*hz
            phrase=decoded[a:b]
            active=np.flatnonzero(abs(phrase)>.009)
            assert active[0]/hz>.05 and active[-1]/hz<3.95 and len(active)>.15*hz
            corr=float(np.corrcoef(master[a:b],phrase)[0,1])
            assert corr>.985
            cue.update(start=round(float(active[0]/hz+4*i),4),end=round(float(active[-1]/hz+4*i),4),
                       masterMatch=round(corr,6))
        data=dict(id=key,reference=sha(welcome),master=sha(wav),aac=sha(m4a),seconds=16,
                  peak=round(float(abs(decoded).max()),5),cues=cues)
        if action=='master' and not report.exists():
            with report.open('x') as out:
                json.dump(data,out,indent=2,ensure_ascii=False)
        assert json.loads(report.read_text())==data
        if action in ('install','check'):
            installed=GAME/'films/field'/m4a.name
            if action=='install' and not installed.exists():
                installed.parent.mkdir(exist_ok=True)
                with installed.open('xb') as out:
                    out.write(m4a.read_bytes())
            assert sha(installed)==data['aac']
        print(action,key,[(c['start'],c['end']) for c in cues],data['peak'],flush=True)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('action',choices=['source','convert','master','check','install'])
    p.add_argument('take',help='New or resumed take name under ../field-voice/')
    p.add_argument('ids',nargs='+')
    p.add_argument('--device',choices=['mps','cpu'],default='mps')
    args=p.parse_args()
    if not re.fullmatch(r'[a-zA-Z0-9_-]+',args.take):
        p.error('Use a simple take name')
    stage=WORK/args.take
    assert stage.resolve().parent==WORK and len(set(args.ids))==len(args.ids)
    index=catalog()
    lessons={k:index[k] for k in args.ids}
    baseline()
    if args.action=='source':
        make_sources(stage,lessons)
        verify_inputs(stage,lessons)
    elif args.action=='convert':
        convert(stage,lessons,args.device)
    else:
        master(stage,lessons,args.action)

if __name__=='__main__':
    main()
