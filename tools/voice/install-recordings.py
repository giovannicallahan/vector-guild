#!/usr/bin/env python3
"""Verify the completed offline voice conversion before updating the game."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
from statistics import mean

ROOT = Path(__file__).resolve().parents[2]
VOICE = ROOT / 'game/voice'


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def inventory(folder):
    return {f.relative_to(folder).as_posix() for f in folder.glob('*/q*.m4a')}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input', required=True, type=Path, help='Original audio directory')
    parser.add_argument('--output', required=True, type=Path, help='Finished retimbre.py render')
    parser.add_argument('--install', action='store_true', help='Replace all checked lesson recordings')
    args = parser.parse_args()
    log = (args.output / 'verification.jsonl').read_text()
    rows = {r['name']: r for r in map(json.loads, log.splitlines())}
    names = inventory(VOICE)
    if not (len(names) == 788 and names == inventory(args.input) == inventory(args.output) == rows.keys()):
        raise SystemExit('The rendered set does not match all 788 game recordings.')
    reference = sha(ROOT / 'game/orbit/mira-welcome.mp4')
    for name, record in rows.items():
        if not (record['film'] == reference and record['input'] == sha(args.input / name)
                and record['output'] == sha(args.output / name)
                and sha(VOICE / name) in (record['input'], record['output'])
                and abs(record['delta_ms']) < 60 and record['envelope'] >= .78
                and .03 < record['peak'] < 1 and record['seconds'] > 0):
            raise SystemExit(f'Unexpected source, changed file or failed audio check for {name}')
    print(f'{len(names)} verified. Total hours {sum(r["seconds"] for r in rows.values())/3600:.2f}, '
          f'maximum drift {max(abs(r["delta_ms"]) for r in rows.values())} ms, '
          f'mean envelope correlation {mean(r["envelope"] for r in rows.values()):.4f}')
    if args.install:
        for name, record in rows.items():
            target = VOICE / name
            if sha(target) == record['output']:
                continue
            tmp = target.with_suffix('.m4a.part')
            shutil.copyfile(args.output / name, tmp)
            if sha(tmp) != record['output']:
                raise SystemExit(f'Copy failed for {name}')
            os.replace(tmp, target)
        print('Installed all verified recordings. Regenerate motion and the service worker next.')


if __name__ == '__main__':
    main()
