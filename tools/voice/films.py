#!/usr/bin/env python3
"""Record Mira's captions locally and add a switchable voice track.

Use the same Kokoro and OpenVoice installations as voyages.py. The original
animation stream is copied unchanged. Re-running replaces the narration,
without ever using the old audio as a voice source.
"""
from pathlib import Path
import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import av
import numpy as np

TOOLS = Path(__file__).resolve().parent
ROOT = TOOLS.parents[1]
BUILD = ROOT/'build/living/narration'
BANK = BUILD/'clips'
BASE = BUILD/'base'
AUDIO = BUILD/'revoiced'
HZ = 22050


def spoken(cue):
    # Preserve the caption while giving the synthesizer a literal reading.
    for number, words in [('1.59','one point five nine'), ('4.9','four point nine'),
                          ('6.28','six point two eight'), ('37.5','thirty seven point five')]:
        cue = cue.replace(number,words)
    return cue.replace(' X gate', ' ex gate').replace(' pi meters', ' pie meters')


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def prepare(reels, kokoro, model, device):
    BASE.mkdir(exist_ok=True, parents=True)
    BANK.mkdir(exist_ok=True, parents=True)
    env = dict(os.environ, PYTHONDONTWRITEBYTECODE='1', PYTHONPATH=str(model/'OpenVoice'))
    needed, text = {}, {}
    for reel in reels:
        for i, (_, caption) in enumerate(reel['cues'],1):
            key = reel['id']+f'/q{i:02}'
            words = spoken(caption)
            name = hashlib.sha256(words.encode()).hexdigest()
            needed[key] = BANK/(name+'.m4a')
            text[name] = words
    pending = {n:t for n,t in text.items() if not (BANK/(n+'.m4a')).exists()}
    if pending:
        scripts = BUILD/'scripts.json'
        scripts.write_text(json.dumps(pending))
        subprocess.run([kokoro/'venv/bin/python',TOOLS/'render.py',scripts,BANK,'af_heart'],
                       cwd=kokoro, env=env, check=True)
    args = [sys.executable, TOOLS/'retimbre.py', '--input', BASE, '--output', AUDIO,
            '--model', model, '--device', device]
    for key, src in needed.items():
        dest = BASE/(key+'.m4a')
        dest.parent.mkdir(exist_ok=True)
        shutil.copyfile(src,dest)
        args.extend(['--lesson',key])
    subprocess.run(args, env=env, check=True)
    verification = {v['name']:v for v in map(json.loads,(AUDIO/'verification.jsonl').read_text().splitlines())}
    for key, original in needed.items():
        name = key+'.m4a'
        item = verification[name]
        if item['input'] != sha(original) or item['output'] != sha(AUDIO/name):
            raise ValueError('Unverified source '+key)


def samples(clip):
    with av.open(str(clip)) as f:
        blocks = list(f.decode(audio=0))
    if blocks[0].sample_rate != HZ:
        raise ValueError(f'Expected {HZ} Hz')
    return np.concatenate([b.to_ndarray().reshape(-1) for b in blocks]).astype('<f4')


def assemble(reel, ffmpeg):
    rate = ['-f','f32le','-ar',str(HZ),'-ac','1']
    voice = np.zeros(HZ*reel['seconds'],dtype='<f4')
    cues = reel['cues']
    for index,(t,_) in enumerate(cues):
        key = reel['id']+f'/q{index+1:02}'
        x = samples(AUDIO/(key+'.m4a'))
        active = np.flatnonzero(abs(x)>.004)
        x = x[max(0,active[0]-1150):active[-1]+2000].copy()
        # Leave a small, consistent breath between successive lines.
        start = int((t+.075)*HZ)
        end = int(((cues[index+1][0] if index+1<len(cues) else reel['seconds'])-.12)*HZ)
        if len(x)>end-start:
            speed = len(x)/(end-start)+.022
            print('Tempo',key,round(speed,3),flush=True)
            if speed>1.32:
                raise ValueError('Shorten the caption for '+key)
            raw = subprocess.check_output([ffmpeg,'-v','error',*rate,'-i','pipe:0',
                    '-af',f'atempo={speed}',*rate,'pipe:1'],input=x.tobytes())
            x = np.frombuffer(raw,dtype='<f4').copy()
        if len(x)>end-start+int(.07*HZ) or len(x)<.45*HZ:
            raise ValueError('Cue length '+key)
        # Match the loudness of phrases without clipping the loudest syllables.
        x *= min(.102/np.sqrt(np.mean(x*x)),.85/np.max(abs(x)))
        x[:150] *= np.linspace(0,1,150)
        x[-300:] *= np.linspace(1,0,300)
        voice[start:start+len(x)] = x
    src = ROOT/'game'/reel['src']
    destination = BUILD/src.name
    subprocess.run([ffmpeg,'-y','-v','error','-i',src,*rate,'-i','pipe:0',
        '-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','64k',
        '-metadata:s:a:0','language=eng','-movflags','+faststart',destination],
        input=voice.tobytes(),check=True)
    decoded = samples(destination)
    if not np.isfinite(decoded).all() or abs(len(decoded)-len(voice))>HZ*.07:
        raise ValueError('Voice timing '+str(src))
    if np.max(abs(decoded))>1.01 or np.corrcoef(decoded[:len(voice)],voice)[0,1]<.91:
        raise ValueError('Voice check '+str(src))
    with av.open(str(destination)) as f:
        assert len(f.streams.video)==len(f.streams.audio)==1
        assert f.streams.video[0].frames==24*reel['seconds']
        assert f.streams.audio[0].codec_context.name=='aac'
    return destination, src


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--kokoro',type=Path,required=True)
    ap.add_argument('--model',type=Path,default=ROOT/'build/mira/studio')
    ap.add_argument('--device',choices=['cpu','mps'],default='cpu')
    ap.add_argument('--install',action='store_true')
    args=ap.parse_args()
    code = "global.window={}; require(process.argv[1]); console.log(JSON.stringify(window.MCReels))"
    reels = json.loads(subprocess.check_output(['node','-e',code,ROOT/'game/films/reels.js']))
    if not args.install:
        reels=[r for r in reels if (ROOT/'game'/r['src']).exists()]
    for r in reels:
        assert re.fullmatch(r'[a-z][a-z0-9]*',r['id']) and r['src']=='films/'+r['id']+'.mp4'
    prepare(reels, args.kokoro.resolve(), args.model.resolve(), args.device)
    done = [assemble(reel,os.environ.get('FFMPEG','ffmpeg')) for reel in reels]
    if args.install:
        for movie, dst in done:
            shutil.copyfile(movie,dst)
    print('Verified',len(done),'narrated films.', 'Installed.' if args.install else 'Staged.')


if __name__=='__main__':
    main()
