"""Inspect shipped AACs using local PyAV and FFmpeg, no synthesis or network.
Pass --take observation to compare the private ledgers and PCM masters as well.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import wave

import av
import numpy as np

if not __debug__:
    raise RuntimeError('Do not disable audit assertions')
root=Path(__file__).resolve().parents[2]
game=root/'game'
expected='eac5c57494542d304475a87ab2a189251943fd493583eafcb29af970938ef4d9'
fps=22050

def digest(data):
    return hashlib.sha256(data).hexdigest()

def file(p):
    return digest(p.read_bytes())

def ledger(p):
    rows=list(map(json.loads,p.read_text().splitlines()))
    records={d['name']:d for d in rows}
    assert len(records)==len(rows)
    return records

def inspect(key,lines,source,reference):
    path=game/'films/field'/(key+'.m4a')
    with av.open(str(path)) as stream:
        assert len(stream.streams)==len(stream.streams.audio)==1
        a=stream.streams.audio[0]
        assert a.codec_context.name=='aac'
        assert a.codec_context.channels==1 and a.codec_context.sample_rate==fps
        assert a.start_time==0 and a.duration*a.time_base==16
        signal=np.concatenate([x.to_ndarray().reshape(-1) for x in stream.decode(audio=0)])
    assert fps*16<=len(signal)<fps*16+1024 and np.isfinite(signal).all()
    assert np.max(abs(signal))<.99
    if source:
        report=json.loads((source/'reports'/(key+'.json')).read_text())
        wav=source/'tracks'/(key+'.wav')
        assert file(wav)==report['master'] and file(path)==report['aac']
        assert file(path)==file(source/'tracks'/(key+'.m4a'))
        assert report['reference']==expected and report['seconds']==16
        with wave.open(str(wav),'rb') as f:
            assert f.getnchannels()==1 and f.getsampwidth()==2 and f.getnframes()==16*fps and f.getframerate()==fps
            master=np.frombuffer(f.readframes(f.getnframes()),dtype='<i2').astype(float)/32768
    metadata=subprocess.run([os.environ.get('FFMPEG','ffmpeg'),'-nostdin','-hide_banner','-i',path,
                             '-af','ebur128=peak=true:framelog=verbose','-f','null','-'],
                            check=True,capture_output=True,text=True).stderr
    level=float(re.search(r'\bI:\s*([-\d.]+) LUFS',metadata).group(1))
    peak=float(re.search(r'Peak:\s*([-\d.]+) dBFS',metadata).group(1))
    assert -23<=level<=-17 and peak<-.3,(key,level,peak)
    cues=[]
    for i,line in enumerate(lines):
        start=i*4*fps
        segment=signal[start:start+4*fps]
        audible=np.flatnonzero(np.abs(segment)>.009)
        onset=audible[0]/fps
        end=audible[-1]/fps
        assert .05<onset<.26 and .9<end<3.90 and len(audible)>int(.15*fps),(key,i,onset,end)
        q={'at':i*4,'first':round(float(onset),4),'last':round(float(end),4)}
        if source:
            name=f'{key}/q{i+1:02}'
            clip=name+'.m4a'
            marker=report['cues'][i]
            entry=reference[clip]
            assert marker['slot']==i*4 and marker['text']==line
            assert entry['film']==expected and entry['envelope']>.9 and abs(entry['delta_ms'])<60
            assert entry['input']==marker['base']==file(source/'base'/clip)
            assert entry['output']==marker['matched']==file(source/'revoiced'/clip)
            assert entry['input']!=entry['output']
            similarity=float(np.corrcoef(segment,master[start:start+4*fps])[0,1])
            assert similarity>.99
            q.update(conversion=entry['envelope'],match=round(similarity,6))
        cues.append(q)
    summary={'src':str(path.relative_to(game)),'sha256':file(path),'bytes':path.stat().st_size,
             'textSha256':digest('\n'.join(lines).encode())}
    print(key,level,'LUFS,',peak,'dBTP,',[(x['first'],x['last']) for x in cues])
    return summary,cues

def run():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--take')
    cli.add_argument('--issue',action='store_true',help='Write a new manifest after audition and full ledger validation')
    args=cli.parse_args()
    source=reference=None
    if args.take:
        assert re.fullmatch(r'[A-Za-z0-9_-]+',args.take)
        source=root.parent/'field-voice'/args.take
        reference=ledger(source/'revoiced/verification.jsonl')
    assert file(game/'orbit/mira-welcome.mp4')==expected
    script=(game/'stem/field/voice.js').read_text()
    catalog=json.loads(script.split('window.FieldVoice = ')[1].strip().removesuffix(';'))
    assert set(catalog)=={f'M{n:02}' for n in range(1,22)}
    assert set(x.name for x in (game/'films/field').iterdir())=={key+'.m4a' for key in catalog}
    data={'reference':expected,'seconds':16,'sampleRate':fps,'channels':1,'lessons':{}}
    cues=[]
    for key,lines in catalog.items():
        assert len(lines)==4 and all(isinstance(t,str) and t.strip() for t in lines)
        record,rows=inspect(key,lines,source,reference)
        data['lessons'][key]=record
        cues.extend(rows)
    assert len({v['sha256'] for v in data['lessons'].values()})==len(catalog)
    manifest=Path(__file__).with_name('field-voice-manifest.json')
    if args.issue:
        assert source
        with manifest.open('x') as f:
            json.dump(data,f,indent=2)
            f.write('\n')
    assert json.loads(manifest.read_text())==data
    print('PASS',len(catalog),'tracks,',len(cues),'cues,',sum(x['bytes'] for x in data['lessons'].values()),'bytes')
    for field in ('first','last','conversion','match'):
        values=[x[field] for x in cues if field in x]
        if values:print(field,min(values),max(values))

if __name__=='__main__':
    run()
