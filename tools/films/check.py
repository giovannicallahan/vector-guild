"""Decode each movie, verify delivery properties and compare its poster to the footage."""
from __future__ import annotations
import argparse
import subprocess

import numpy as np
from PIL import Image
from make import BUILD, MOVIES, FPS, WIDTH, HEIGHT, POSTER, encoder, manifest

W, H = 192, 108


def check(reel, narrated=False):
    name = reel['id']
    assert reel['src'] == f'films/{name}.mp4'
    assert reel['poster'] == f'films/{name}.webp'
    assert [cue[0] for cue in reel['cues']] == [0, 4, 8, 12]
    assert all(0 < len(cue[1].split()) <= 11 for cue in reel['cues'])
    assert reel['seconds'] == 16 and 0 <= POSTER[name] < 16
    movie = MOVIES / (name + '.mp4')
    poster = MOVIES / (name + '.webp')
    stream = movie.read_bytes()
    assert 0 < stream.find(b'moov') < stream.find(b'mdat'), 'missing fast start'
    # No null-output shortcut. Decode every frame through the end.
    cmd = [encoder(), '-hide_banner', '-nostats', '-xerror', '-i', movie,
           '-vf', f'scale={W}:{H}', '-pix_fmt', 'rgb24', '-f', 'rawvideo', 'pipe:1']
    result = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    log = result.stderr.decode(errors='replace').split('Stream mapping:')[0]
    assert result.returncode == 0, result.stderr.decode(errors='replace')
    assert log.count('Video:') == 1
    if narrated:
        assert log.count('Audio:') == 1 and 'Audio: aac' in log, 'expected one AAC stream'
    else:
        assert 'Audio:' not in log, 'expected silent clips'
    assert 'Video: h264' in log and 'yuv420p' in log
    assert f'{WIDTH}x{HEIGHT}' in log and f'{FPS} fps' in log
    assert 'Duration: 00:00:16.00' in log and 'start: 0.000000' in log
    data = np.frombuffer(result.stdout, np.uint8).reshape((-1, H, W, 3))
    assert len(data) == FPS * reel['seconds']
    assert data.max(axis=(1, 2, 3)).min() > 120, 'blank frame'
    sample = data[::6].astype('int16')
    movement = np.abs(np.diff(sample, axis=0)).mean(axis=(1, 2, 3))
    assert np.count_nonzero(movement > .15) > 28, 'unexpectedly static'
    with Image.open(poster) as thumb:
        assert thumb.format == 'WEBP' and thumb.size == (768, 432)
        scaled = np.asarray(thumb.convert('RGB').resize((W, H), Image.Resampling.LANCZOS), dtype='int16')
    i = round(FPS*POSTER[name])
    difference = min(np.abs(scaled-frame).mean() for frame in data[max(i-2, 0):i+3])
    assert difference < 7, 'poster mismatch'
    return movie.stat().st_size + poster.stat().st_size


def contact_sheet(reels):
    BUILD.mkdir(parents=True, exist_ok=True)
    for start in range(0, len(reels), 16):
        batch = reels[start:start+16]
        montage = Image.new('RGB', (4*400, 225*((len(batch)+3)//4)))
        for index, reel in enumerate(batch):
            with Image.open(MOVIES/(reel['id']+'.webp')) as im:
                tile = im.resize((400,225), Image.Resampling.LANCZOS)
                montage.paste(tile, (400*(index%4),225*(index//4)))
        out = BUILD / f'posters-{start//16+1}.jpg'
        montage.save(out, quality=96)
        print(out)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('films', nargs='*', help='Optional IDs to check')
    parser.add_argument('--narrated', action='store_true',
                        help='Require exactly one AAC stream instead of silent movies')
    args = parser.parse_args()
    reels = manifest()
    ids = [r['id'] for r in reels]
    assert len(set(ids)) == len(ids) and set(ids) == set(POSTER)
    assert not set(args.films).difference(ids)
    selected = [r for r in reels if not args.films or r['id'] in args.films]
    size = 0
    for reel in selected:
        size += check(reel, args.narrated)
        print('OK', reel['id'], flush=True)
    print(f'{len(selected)} films, {len(selected)*FPS*16:,} frames, {size:,} bytes including posters')
    if not args.films: contact_sheet(selected)
