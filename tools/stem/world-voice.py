#!/usr/bin/env python3
"""Build a batch of local Observatory narrations. Use a new take for changed scripts."""
import argparse
import json
import os
from pathlib import Path
import re
import runpy
import subprocess
import sys

v=runpy.run_path(str(Path(__file__).with_name("field-voice.py")))
root=v['ROOT']
work=root.parent/'world-voice'
destination=root/'game/films/worlds'

def read(modules):
    assert modules and all(re.fullmatch('[a-z0-9-]+',s) for s in modules)
    code="""for(const f of process.argv.slice(1))require('./game/stem/worlds/'+f+'.js');
console.log(JSON.stringify(Object.fromEntries(Object.entries(PlanetLessons).map(([k,m])=>[k,m.lines]))))"""
    scripts=json.loads(subprocess.check_output(['node','-e',code,*modules],cwd=root))
    assert scripts
    for key,lines in scripts.items():
        assert re.fullmatch(r'U\d\d-P\d\d-(?:C\d\d-(?:T\d\d|CAP)|PROJECT)',key)
        assert len(lines)==4 and all(isinstance(t,str) and t.strip() for t in lines)
    return {k:list(map(v['spoken'],lines)) for k,lines in scripts.items()}

def run():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("action",choices=['source','convert','master','install','check'])
    p.add_argument("take")
    p.add_argument("modules",nargs='+')
    p.add_argument("--select",default=".*")
    p.add_argument("--device",choices=['cpu','mps'],default="mps")
    args=p.parse_args()
    if not re.fullmatch(r'[a-z0-9_-]+',args.take):
        p.error('Choose a simple take name')
    stage=work/args.take
    assert stage.resolve().parent==work and not stage.is_symlink()
    index=read(args.modules)
    card=stage/'cue-sheet.json'
    if args.action=='source' and not card.exists():
        sheet={k:t for k,t in index.items() if re.fullmatch(args.select,k)}
        assert sheet
        stage.mkdir(exist_ok=True,parents=True)
        with card.open('x') as f:
            json.dump(sheet,f,indent=2,ensure_ascii=False)
    sheet=json.loads(card.read_text())
    batch={k:t for k,t in sheet.items() if re.fullmatch(args.select,k)}
    assert batch
    for key,lines in batch.items():
        assert index[key]==lines, f'{key} changed since recording'
    v['baseline']()
    if args.action=='source':
        v['make_sources'](stage,batch)
        logs=v['verify_inputs'](stage,batch)
        print('Longest cues',sorted([(r['seconds'],r['name']) for r in logs.values()],reverse=True)[:5])
    elif args.action=='convert':
        logs=v['verify_inputs'](stage,batch)
        model=Path(os.environ['MODEL']).resolve()
        assert v['sha'](model/'OpenVoice/openvoice/models.py')=='54f9e8284a0e9a89c75cb3163d2694cf34d90a5d05cfbcbf12ccd4f0b1ba2dc8'
        prior=v['ledger'](stage/'revoiced/verification.jsonl')
        options=[]
        for key in batch:
            for i in range(1,5):
                name=f'{key}/q{i:02}'
                out=stage/'revoiced'/(name+'.m4a')
                if name+'.m4a' in prior:
                    r=prior[name+'.m4a']
                    assert r['output']==v['sha'](out) and r['input']==logs[name]['m4a'] and r['film']==v['sha'](v['welcome'])
                else:
                    assert not out.exists() and not out.with_suffix('.part').exists()
                    options.extend(['--lesson',name])
        if options:
            env=dict(os.environ,PYTHONPATH=str(model/'OpenVoice'),PYTHONDONTWRITEBYTECODE='1')
            subprocess.run([sys.executable,'-B',root/'tools/voice/retimbre.py','--model',model,'--device',args.device,
                            '--input',stage/'base','--output',stage/'revoiced','--film',v['welcome'],*options],env=env,check=True)
    else:
        # One bad cue must not prevent review of unrelated work.
        errors=[]
        for key,lines in batch.items():
            try:
                v['master'](stage,{key:lines},'master' if args.action=='master' else 'audit')
                if args.action in ['install','check']:
                    src=stage/'tracks'/(key+'.m4a')
                    path=destination/src.name
                    if args.action=='install' and not path.exists():
                        destination.mkdir(exist_ok=True)
                        with path.open('xb') as out:
                            out.write(src.read_bytes())
                    assert v['sha'](src)==v['sha'](path)
            except (AssertionError,KeyError,FileNotFoundError) as exc:
                errors.append((key,str(exc)))
        if errors:
            raise SystemExit(str(errors))

if __name__=='__main__':
    run()
