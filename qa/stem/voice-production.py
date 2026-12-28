"""Local-only Stats narration build. No model downloads, no network.
Use --stage outside the repository. Original film, clean performance,
OpenVoice output and mux are always different files. Run with python -B.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import time

ROOT=Path(__file__).resolve().parents[2]
TOOLS=ROOT/'tools/voice'
GAME=ROOT/'game'
WELCOME=GAME/'orbit/mira-welcome.mp4'
REFERENCE='eac5c57494542d304475a87ab2a189251943fd493583eafcb29af970938ef4d9'
ONNX='7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5'
VOICES='bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d'
sys.path.insert(0,str(TOOLS))

def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()

def log(p,data):
    with p.open('a') as stream:
        stream.write(json.dumps(data,ensure_ascii=False)+'\n')

def catalog():
    program="""global.window={};require('./game/films/statistics/reels.js');
    require('./game/films/dilution.js');
    console.log(JSON.stringify({...window.StatisticsFilms,dilution:window.MCDilutionReel}))"""
    index=json.loads(subprocess.check_output(['node','-e',program],cwd=ROOT))
    assert len(index)==106
    for key,item in index.items():
        assert key==item['id'] and item['seconds']==16 and [c[0] for c in item['cues']]==[0,4,8,12]
        assert item['src']==('films/dilution.mp4' if key=='dilution' else 'films/statistics/'+key+'.mp4')
    return index

def parse():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('operation',choices=['source','convert','mux','install','check'])
    p.add_argument('--stage',type=Path,required=True)
    p.add_argument('--clean-from',type=Path,help='Re-use raw Kokoro WAVs in separate staging, with 150 ms guard silence')
    p.add_argument('--device',choices=['mps','cpu'],default='mps')
    p.add_argument('--ids',nargs='+')
    p.add_argument('--feedback',action='store_true',help='Separate Frequency hint and success cues')
    args=p.parse_args()
    stage=args.stage.resolve()
    assert stage!=ROOT and ROOT not in stage.parents and digest(WELCOME)==REFERENCE
    for sub in ['original','performance','base','revoiced','tracks','films','reports']:
        (stage/sub).mkdir(exist_ok=True,parents=True)
    if args.feedback:
        assert not args.ids
        return args,stage,{'frequency-hint':{'cues':[(0,'Check each card against its telescope label. Count every request once.')]},
                           'frequency-success':{'cues':[(0,'You found the missing request. Now the bars agree with all ten records.')]}}
    index=catalog()
    ids=args.ids or list(index)
    if not args.ids and args.operation in ['install','check']:
        ids.remove('frequency')  # A separately rendered visual master.
    assert len(set(ids))==len(ids) and all(k in index for k in ids)
    return args,stage,{k:index[k] for k in ids}

def preserve(stage,reels,originals=None):
    logpath=stage/'original.jsonl'
    backups={v['id']:v for v in map(json.loads,logpath.read_text().splitlines())} if logpath.exists() else {}
    for k,r in reels.items():
        item=originals/'original'/(k+'.mp4') if originals else GAME/r['src']
        dst=stage/'original'/(k+'.mp4')
        if k in backups:
            assert digest(dst)==backups[k]['sha256'] and r['cues']==backups[k]['cues'],k
        else:
            assert not dst.exists()
            with dst.open('xb') as out:
                out.write(item.read_bytes())
            assert digest(dst)==digest(item)
            log(logpath,dict(id=k,sha256=digest(dst),source=r['src'],cues=r['cues']))

def synthesize(stage,reels,clean_from=None):
    from speak import spoken
    import soundfile as sf
    import onnxruntime as rt
    rt.disable_telemetry_events()
    from kokoro_onnx import Kokoro
    model=Path(os.environ['KOKORO'])
    onnx=model/'kokoro-v1.0.onnx'
    bank=model/'voices-v1.0.bin'
    assert digest(onnx)==ONNX and digest(bank)==VOICES
    opts=rt.SessionOptions()
    opts.intra_op_num_threads=3
    opts.inter_op_num_threads=1
    session=rt.InferenceSession(str(onnx),sess_options=opts,providers=['CPUExecutionProvider'])
    engine=Kokoro.from_session(session,str(bank))
    source_log=stage/'performances.jsonl'
    previous={v['name']:v for v in map(json.loads,source_log.read_text().splitlines())} if source_log.exists() else {}
    clean_sources=stack(clean_from/'performances.jsonl') if clean_from else {}
    t=time.monotonic()
    for k,reel in reels.items():
        lengths=[]
        for i,(_,caption) in enumerate(reel['cues'],1):
            script=spoken(caption)
            name=f'{k}/q{i:02}'
            clean=stage/'performance'/(name+'.wav')
            base=stage/'base'/(name+'.m4a')
            if name in previous:
                saved=previous[name]
                assert saved['script']==script and saved['wav']==digest(clean) and saved['m4a']==digest(base)
                continue
            for dest in [clean,base]:
                dest.parent.mkdir(parents=True,exist_ok=True)
            assert not base.exists(),base
            if clean_from:
                raw=clean_from/'performance'/(name+'.wav')
                assert clean_sources[name]['script']==script and digest(raw)==clean_sources[name]['wav']
                assert not clean.exists()
                shutil.copyfile(raw,clean)
            if clean.exists():
                # Resume the compression step only if a preserved WAV is present.
                samples,rate=sf.read(str(clean))
            else:
                samples,rate=engine.create(script,voice='af_heart',speed=.95,lang='en-us')
                sf.write(str(clean),samples,rate,subtype='PCM_16')
            seconds=round(len(samples)/rate,4)
            assert .4<seconds<8,(k,i,seconds)
            # Keep the same M4A input layout for retimbre.py without a lossy
            # intermediate between the source model and the converter.
            pad=['-af','adelay=150:all=1,apad=pad_dur=0.15'] if clean_from else []
            subprocess.run([os.environ['FFMPEG'],'-nostdin','-n','-v','error','-i',clean,*pad,'-c:a','alac',base],check=True)
            log(source_log,dict(name=name,script=script,wav=digest(clean),m4a=digest(base),rate=rate,seconds=seconds))
            lengths.append(seconds)
        if lengths:
            print(k,lengths,round(time.monotonic()-t,1),'seconds elapsed',flush=True)

def convert(stage,reels,device):
    model=Path(os.environ['MODEL'])
    assert subprocess.check_output(['git','-C',model/'OpenVoice','rev-parse','HEAD'],text=True).strip()=='74a1d147b17a8c3092dd5430504bd83ef6c7eb23'
    saved={v['name']:v for v in map(json.loads,(stage/'performances.jsonl').read_text().splitlines())}
    keys=[]
    for k in reels:
        for i in range(1,len(reels[k]['cues'])+1):
            name=f'{k}/q{i:02}'
            assert digest(stage/'base'/(name+'.m4a'))==saved[name]['m4a']
            keys.extend(['--lesson',name])
    env=dict(os.environ,PYTHONPATH=str(model/'OpenVoice'),PYTHONDONTWRITEBYTECODE='1')
    subprocess.run([sys.executable,'-B',TOOLS/'retimbre.py','--model',model,'--device',device,'--input',stage/'base','--output',stage/'revoiced','--film',WELCOME,*keys],env=env,check=True)

def stack(p):
    return {v['name']:v for v in map(json.loads,p.read_text().splitlines())}

def assemble(stage,reels,operation):
    import av
    import numpy as np
    import wave
    from speak import spoken
    ffmpeg=os.environ.get('FFMPEG','ffmpeg')
    hz=22050
    def audio(p):
        with av.open(str(p)) as f:
            assert len(f.streams.audio)==1
            assert f.streams.audio[0].codec_context.name=='aac'
            assert f.streams.audio[0].codec_context.sample_rate==hz
            assert f.streams.audio[0].codec_context.channels==1
            return np.concatenate([b.to_ndarray().reshape(-1) for b in f.decode(audio=0)]).astype('<f4')
    def video(p):
        h=hashlib.sha256()
        with av.open(str(p)) as f:
            assert len(f.streams.video)==1 and len(f.streams.audio)==1,p
            v=f.streams.video[0]
            assert v.codec_context.name=='h264' and v.frames==384 and v.average_rate==24,p
            assert (v.codec_context.width,v.codec_context.height)==(1280,720)
            for b in f.demux(v):
                h.update(bytes(b))
        return h.hexdigest()
    source=stack(stage/'performances.jsonl')
    verification=stack(stage/'revoiced'/'verification.jsonl')
    confirmed=(stage.parent if stage.name=='guard' else stage)/'verified.jsonl'
    seen={v['id']:v for v in map(json.loads,confirmed.read_text().splitlines())} if confirmed.exists() else {}
    data=[]
    for k,reel in reels.items():
        feedback='src' not in reel
        original=stage/'original'/(k+'.mp4')
        track=stage/'tracks'/(k+'.wav')
        movie=stage/'films'/(k+'.mp4')
        destination=None if feedback else GAME/reel['src']
        voice=np.zeros(hz*16,dtype='<f4')
        cues=[]
        for i,(t,caption) in enumerate(reel['cues'],1):
            name=f'{k}/q{i:02}'
            base=stage/'base'/(name+'.m4a')
            clip=stage/'revoiced'/(name+'.m4a')
            record=verification[name+'.m4a']
            assert source[name]['script']==spoken(caption)
            assert source[name]['wav']==digest(stage/'performance'/(name+'.wav'))
            assert record['input']==digest(base)==source[name]['m4a']
            assert record['film']==REFERENCE and record['output']==digest(clip)
            assert record['envelope']>.78 and abs(record['delta_ms'])<60
            x=audio(clip)
            active=np.flatnonzero(abs(x)>.004)
            x=x[max(0,active[0]-1150):active[-1]+2000].copy()
            speed=1.
            if not feedback and len(x)>hz*3.80:
                speed=len(x)/(hz*3.80)+.022
                assert speed<=1.32,(name,speed)
                rate=['-f','f32le','-ar',str(hz),'-ac','1']
                raw=subprocess.check_output([ffmpeg,'-v','error',*rate,'-i','pipe:0','-af',f'atempo={speed}',*rate,'pipe:1'],input=x.tobytes())
                x=np.frombuffer(raw,dtype='<f4').copy()
            assert .45*hz<len(x)<(6.30 if feedback else 3.86)*hz,(name,len(x)/hz)
            x*=min(.102/np.sqrt(np.mean(x*x)),.85/np.max(abs(x)))
            x[:150]*=np.linspace(0,1,150)
            x[-300:]*=np.linspace(1,0,300)
            start=int((t+.075)*hz)
            voice[start:start+len(x)]=x
            cues.append(dict(caption=caption,spoken=source[name]['script'],sourceSha256=record['input'],
                             convertedSha256=record['output'],envelope=record['envelope'],
                             tempo=round(speed,5),start=round(start/hz,4),end=round((start+len(x))/hz,4)))
        if feedback:
            voice=voice[:start+len(x)+int(.09*hz)]
        pcm=(voice*32767).round().astype('<i2').tobytes()
        if not track.exists() and operation=='mux':
            with track.open('xb') as f:
                with wave.open(f,'wb') as w:
                    w.setparams((1,2,hz,len(voice),'NONE','not compressed'))
                    w.writeframes(pcm)
        with wave.open(str(track),'rb') as w:
            assert (w.getnchannels(),w.getsampwidth(),w.getframerate(),w.getnframes())==(1,2,hz,len(voice))
            assert w.readframes(w.getnframes())==pcm
        if feedback:
            item=dict(id=k,welcomeSha256=REFERENCE,trackSha256=digest(track),seconds=len(voice)/hz,cues=cues)
            report=stage/'reports'/(k+'.json')
            if operation=='mux' and not report.exists():
                with report.open('x') as f:
                    json.dump(item,f,indent=2,ensure_ascii=False)
            assert json.loads(report.read_text())==item and item['seconds']<6.5
            print(k,'verified',round(item['seconds'],2),'seconds',flush=True)
            continue
        if not movie.exists() and operation=='mux':
            subprocess.run([ffmpeg,'-n','-nostdin','-v','error','-i',original,'-i',track,'-map','0:v:0','-map','1:a:0',
                            '-c:v','copy','-c:a','aac','-b:a','64k','-metadata:s:a:0','language=eng','-movflags','+faststart',movie],check=True)
        signal=audio(movie)
        vhash=video(movie)
        assert vhash==video(original),k
        assert np.isfinite(signal).all() and abs(len(signal)-len(voice))<.07*hz
        assert abs(signal).max()<1.0,k
        corr=np.corrcoef(voice,signal[:len(voice)])[0,1]
        assert corr>.91,k
        for j,info in enumerate(cues):
            phrase=signal[j*4*hz:(j+1)*4*hz]
            active=np.flatnonzero(abs(phrase)>.009)
            assert active[0]/hz>.02 and active[-1]/hz<3.99 and len(active)>.15*hz,(k,j)
            info['decodedStart']=round(j*4+active[0]/hz,4)
            info['decodedEnd']=round(j*4+active[-1]/hz,4)
        item=dict(id=k,source=reel['src'],sourceSha256=digest(original),welcomeSha256=REFERENCE,
                  sha256=digest(movie),videoSha256=vhash,trackSha256=digest(track),verified=True,
                  peak=round(float(abs(signal).max()),4),rms=round(float(np.mean(signal**2)**.5),4),
                  correlation=round(float(corr),4),cues=cues)
        if operation=='mux':
            report=stage/'reports'/(k+'.json')
            if report.exists():
                assert json.loads(report.read_text())==item
            else:
                with report.open('x') as f:
                    json.dump(item,f,indent=2,ensure_ascii=False)
        else:
            assert json.loads((stage/'reports'/(k+'.json')).read_text())==item
            assert k!='frequency','Frequency visuals are integrated by the lead'
            if operation=='install' and digest(destination)!=item['sha256']:
                assert digest(destination)==item['sourceSha256'],k
                shutil.copyfile(movie,destination)
            assert digest(destination)==item['sha256']
            if k not in seen and operation=='install':
                log(confirmed,item)
            else:
                assert seen[k]==item
        data.append(item)
        print(operation,k,item['correlation'],item['peak'],flush=True)
    if data:
        print('Verified',len(data),'films',flush=True)

if __name__=='__main__':
    args,stage,reels=parse()
    if not args.feedback:
        preserve(stage,reels,args.clean_from)
    if args.operation=='source':
        synthesize(stage,reels,args.clean_from)
    elif args.operation=='convert':
        convert(stage,reels,args.device)
    else:
        assemble(stage,reels,args.operation)
