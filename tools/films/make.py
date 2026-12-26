"""Build Mira's silent lesson films from their analytic 3D scenes."""
from __future__ import annotations

import argparse
from pathlib import Path
import os
import platform
import shutil
import subprocess
import json
from time import monotonic

ROOT = Path(__file__).resolve().parents[2]
MOVIES = ROOT / 'game/films'
BUILD = ROOT / 'build/living/films'
FPS, WIDTH, HEIGHT = 24, 1280, 720
# Pick informative moments, including the final result for constructions.
POSTER = dict(orbit=9.4, triangle=15.5, transit=9.8, gears=5.1, freefall=10.15,
              splitter=2.1, harmonics=12.47, shortcut=14.5, wheel=7.3, contours=11,
              flip=7.7, binomial=12.95, thrusters=14.6, discs=6.6, helix=14.9,
              telescope=10.8,
              bridge=14.4, reach=5.2, turbine=14.61, clipping=12.75,
              printer=11.4, fault=13.9, sonar=9.7, bakery=14.8,
              dice=14.6, rover=10.24, sailing=9.3, folds=11.19,
              hanoi=8.98, seasons=3.8, pulsar=6.14, comet=9.4)


def manifest():
    # Evaluate the same classic script that ships on the phone.
    code = "global.window={};require(process.argv[1]);console.log(JSON.stringify(window.MCReels))"
    return json.loads(subprocess.check_output(['node', '-e', code, MOVIES/'reels.js']))


def compile_renderer():
    BUILD.mkdir(parents=True, exist_ok=True)
    cmd = [os.environ.get('CXX', 'c++'), '-std=c++17', '-O3', '-ffast-math', '-Wall', '-Wextra']
    if platform.system() == 'Linux':
        cmd.append('-fopenmp')
    subprocess.run(cmd + [ROOT/'tools/films/render.cpp', '-o', BUILD/'render'], check=True)


def encoder():
    return os.environ.get('FFMPEG') or shutil.which('ffmpeg') or 'ffmpeg'


def encode(reel, samples, crf):
    name, seconds = reel['id'], reel['seconds']
    tmp = BUILD/f'{name}.mp4'
    renderer = [BUILD/'render', name, str(WIDTH), str(samples), str(FPS), '0', str(seconds*FPS)]
    cmd = [encoder(), '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
           '-video_size', f'{WIDTH}x{HEIGHT}', '-framerate', str(FPS), '-i', 'pipe:0',
           '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
           '-an', '-c:v', 'libx264', '-profile:v', 'high', '-level:v', '3.1',
           '-movflags', '+faststart', '-g', '48', '-preset', 'fast', '-threads', '6',
           '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
           '-crf', str(crf), '-maxrate', '1600k', '-bufsize', '2300k',
           '-metadata', 'title='+reel['title'], tmp]
    with subprocess.Popen(renderer, stdout=subprocess.PIPE) as raw:
        try:
            subprocess.run(cmd, stdin=raw.stdout, check=True)
        finally:
            raw.stdout.close()
        if raw.wait() != 0:
            raise RuntimeError(f'Renderer failed for {name}')
    # The poster comes from a decoded movie frame. Verify full playback separately.
    subprocess.run([encoder(), '-loglevel', 'error', '-y', '-ss', str(POSTER[name]),
                    '-i', tmp, '-frames:v', '1', '-vf', 'scale=768:432:flags=lanczos',
                    '-c:v', 'libwebp', '-quality', '89', BUILD/f'{name}.webp'], check=True)
    for suffix in ['.mp4', '.webp']:
        (BUILD/(name+suffix)).replace(MOVIES/(name+suffix))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('films', nargs='*', help='Reel IDs to regenerate, default all')
    parser.add_argument('--samples', type=int, default=3, choices=[1, 2, 3, 4],
                        help='Subsamples per axis')
    parser.add_argument('--crf', type=int, default=18)
    args = parser.parse_args()
    reels = manifest()
    unknown = set(args.films) - {r['id'] for r in reels}
    if unknown:
        parser.error(f'Unknown IDs {sorted(unknown)}')
    compile_renderer()
    for reel in reels:
        if not args.films or reel['id'] in args.films:
            start = monotonic()
            encode(reel, args.samples, args.crf)
            size = (MOVIES/(reel['id']+'.mp4')).stat().st_size
            print(f"{reel['id']}  {size:,} bytes in {monotonic()-start:.1f}s", flush=True)
