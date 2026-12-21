#!/usr/bin/env python3
"""Prepare the offline Mira performance. Run from any directory with Python 3,
NumPy and PyAV. Alternatives are local ffmpeg or macOS afconvert plus
predecoded video. Pillow (WebP) is needed only to recreate the sprite sheets.
No model, service, network or editing of original audio is required.

    python3 tools/voice/prepare-motion.py

Use --lesson found/q01 for an incremental update. --frames accepts the original
24 fps shot as 512x512 BGRA frames. A fresh checkout can extract those frames
directly from game/orbit/mira-welcome.mp4 with PyAV or ffmpeg. All build caches are
disposable. The source pose annotations below refer to that specific shot.
"""
import argparse
import hashlib
import json
import math
import os
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import wave

import numpy as np

try:
    import av
except ImportError:
    av = None

ROOT = Path(__file__).resolve().parents[2]
VOICE = ROOT / 'game/voice'
BUILD = ROOT / 'build/mira'
SHOT = ROOT / 'game/orbit/mira-welcome.mp4'
RAW = ROOT / 'build/v471/lipsync/frames.bgra'
TILE, SIDE, SHOT_SIZE = 256, 5, 512
FPS, HZ = 24, 24000
HOP = HZ // FPS
PREFIX = 'window.MCMiraFrames='
ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

# Hand-labelled poses from the source performance. Entries are estimated
# jaw opening, rounding and teeth exposure (0..1), not phoneme labels.
POSE = {
    'm': (0, 0, 0),         # resting smile
    'p': (0, .23, 0),       # pressed lips
    'v': (.14, .05, .28),   # slightly parted
    't': (.19, .18, .63),   # dental
    's': (.23, 0, .98),     # narrow, teeth exposed
    'e': (.46, .02, .84),   # spread vowel
    'a': (.74, .16, .55),   # open vowel
    'A': (1, .11, .25),     # broad opening
    'o': (.56, .91, .11),   # rounded
    'u': (.22, 1, .04),     # pursed
    'r': (.29, .50, .33),   # slight rounding
}
SHOT_POSES = ''.join('''
    mmmmmv eeeooo
    oouppo Aaesep
    pvsrpp AAaeee
    aaAett pmurrr
    rroavv vteetv
    vmmmmm mmmmmm
    mvAAAA ppprer
    rrae vm mmmmv r
    rreaAa eeeeee
    eeeerv pmmvss
    eeeevp pppves
    etrurr etttee
    esssss sseeAe
    eeAess sstvvr
    eeeetv mmmmmm
    mmmmmm mmmmmm
    m
'''.split())
N = len(SHOT_POSES)
assert N == 193
MODEL = np.array([POSE[k] for k in SHOT_POSES], dtype=np.float32)
VERSION = hashlib.sha256(Path(__file__).read_bytes()).hexdigest()[:12]


def raw_frames(path):
    if not path.exists():
        path = BUILD / 'frames.bgra'
        if not path.exists() and av is not None:
            with av.open(str(SHOT)) as video, path.open('wb') as out:
                for frame in video.decode(video=0):
                    reduced = frame.reformat(width=SHOT_SIZE, height=SHOT_SIZE, format='bgra',
                                             interpolation='LANCZOS')
                    out.write(reduced.to_ndarray().tobytes())
        elif not path.exists():
            ffmpeg = shutil.which('ffmpeg')
            if not ffmpeg:
                raise SystemExit('Provide --frames with a 512 px BGRA decode, PyAV, or local ffmpeg.')
            subprocess.run([ffmpeg, '-nostdin', '-loglevel', 'error', '-i', str(SHOT),
                            '-vf', 'scale=512:512:flags=lanczos', '-pix_fmt', 'bgra',
                            '-f', 'rawvideo', '-an', str(path)], check=True)
    if path.stat().st_size != N * SHOT_SIZE**2 * 4:
        raise ValueError(f'{path}: expected {N} BGRA frames at 512px')
    return np.memmap(path, dtype=np.uint8, mode='r', shape=(N, SHOT_SIZE, SHOT_SIZE, 4))


def sheets(frames, output, force):
    """Pack whole frames unchanged apart from uniform resolution reduction."""
    count = SIDE**2
    filenames = []
    for sheet, start in enumerate(range(0, N, count)):
        dest = output / f'mira-frames-{sheet}.webp'
        filenames.append(dest)
        if dest.exists() and not force:
            continue
        from PIL import Image
        batch = frames[start:start + count]
        atlas = Image.new('RGB', (TILE * SIDE, TILE * math.ceil(len(batch) / SIDE)))
        for i, frame in enumerate(batch):
            pic = Image.frombytes('RGBA', (SHOT_SIZE, SHOT_SIZE), frame.tobytes(), 'raw', 'BGRA')
            pic = pic.convert('RGB').resize((TILE, TILE), Image.Resampling.LANCZOS)
            atlas.paste(pic, (i % SIDE * TILE, i // SIDE * TILE))
        atlas.save(dest, 'WEBP', quality=84, method=5)
    print(f'{len(filenames)} sheets, {sum(p.stat().st_size for p in filenames) / 1048576:.2f} MiB', flush=True)


def decode(path):
    """Read PCM at the lesson clock rate without touching the input file."""
    if path.suffix == '.wav':
        with wave.open(str(path)) as wav:
            if (wav.getnchannels(), wav.getsampwidth(), wav.getframerate()) != (1, 2, HZ):
                raise ValueError('Expected a mono 24 kHz 16-bit WAV')
            raw = wav.readframes(wav.getnframes())
    elif av is not None:
        with av.open(str(path)) as media:
            resample = av.AudioResampler(format='s16', layout='mono', rate=HZ)
            chunks = [part.to_ndarray().tobytes() for frame in media.decode(audio=0)
                      for part in resample.resample(frame)]
            chunks.extend(part.to_ndarray().tobytes() for part in resample.resample(None))
            raw = b''.join(chunks)
    elif shutil.which('afconvert'):
        with tempfile.TemporaryDirectory(dir=BUILD) as folder:
            tmp = Path(folder) / 'mono.wav'
            subprocess.run(['afconvert', '-f', 'WAVE', '-d', f'LEI16@{HZ}', '-c', '1',
                            str(path), str(tmp)], check=True)
            return decode(tmp)
    else:
        raw = subprocess.check_output(['ffmpeg', '-nostdin', '-loglevel', 'error',
                                       '-i', str(path), '-ac', '1', '-ar', str(HZ),
                                       '-f', 's16le', '-'])
    if len(raw) < HOP * 6:
        raise ValueError(f'Empty or truncated recording: {path}')
    return np.frombuffer(raw, dtype='<i2').astype(np.float32) / 32768


def acoustic_features(waveform):
    """Estimate broad mouth poses from relative frequency bands. A loud 's'
    must not produce the wide jaw used for an equally loud open vowel.
    Return one target per film frame, slightly anticipating the sound."""
    signal = np.pad(waveform, (0, -len(waveform) % HOP)).reshape(-1, HOP)
    db = lambda x: 10 * np.log10(x + 1e-10)
    ramp = lambda x, lo, hi: np.clip((x - lo) / (hi - lo), 0, 1)
    level = db(np.mean(signal**2, axis=1))
    loud = max(-54, np.percentile(level, 95))
    strength = ramp(level, loud - 32, loud + 1)
    voiced = ramp(level, loud - 29, loud - 18)
    # One 41.67 ms Hann window per frame. Balance between the vowel bands
    # approximates opening and rounding. Frication also indicates teeth.
    power = np.abs(np.fft.rfft(signal * np.hanning(HOP), axis=1))**2
    def band(lo, hi):
        return power[:, round(lo / FPS):round(hi / FPS)].sum(axis=1)
    low, mid = band(96, 400), band(400, 1150)
    high, noise = band(1560, 3500), band(3550, 10900)
    air = ramp(db(noise) - db(low + mid + high), -18, 6)
    open_vowel = ramp(db(mid) - db(low), -13, 5)
    front = ramp(db(high) - db(mid), -22, 2)
    wide = strength * (.36 + .53 * open_vowel) * (1 - .77 * air)
    wide += .14 * air * voiced
    teeth = (.11 + .56 * front + .62 * air) * voiced
    roundness = (1 - front) * (1 - .54 * open_vowel) * voiced * (1 - air)
    def smooth(values):
        a = np.pad(values, (1, 1), mode='edge')
        return a[:-2] * .12 + a[1:-1] * .54 + a[2:] * .34
    return np.column_stack([smooth(v) for v in [wide, roundness, teeth, voiced]]).astype(np.float32)


@lru_cache(maxsize=2)
def transitions(speed, single_take):
    """Costs between nearby frames of the filmed performance. Direction
    changes are possible only on longer lines at quiet, closed-mouth poses.
    No cuts, spatial interpolation, shape warps or independently moved lips."""
    frames = np.repeat(np.arange(N), 6)
    parents = np.zeros((6 * N, 6), dtype=np.int32)
    costs = np.full(parents.shape, 1e6, dtype=np.float32)
    blink = {i + k for i in (8, 74, 128) for k in range(-1, 5)}
    for state, j in enumerate(frames):
        step = state % 3
        direction = 1 if state % 6 >= 3 else -1
        prev = j - direction * step
        if not 0 <= prev < N or direction < 0 and single_take:
            continue
        for k in range(6):
            last = k % 3
            reverse = (k >= 3) != (direction > 0)
            if step == last == 0:
                continue
            if reverse and (step != 1 or last == 2 or speed[prev] > 3 or MODEL[prev, 0] > .22):
                continue
            # Preserve a natural blink cadence. Avoid stepping over fast turns.
            movement = speed[max(j, prev)]
            cost = .032 * abs(step - last)
            if step == 2:
                cost += .05 + .016 * movement**2
            if step == 0:
                cost += .043
            if step != 1 and (prev in blink or j in blink):
                cost += .38
            if reverse:
                cost += 7 + .52 * speed[prev]
            parents[state, k] = prev * 6 + k
            costs[state, k] = cost
    return frames, parents, costs


def match(features, speed):
    """Minimum-cost monotone passes. A soft, slow sweep through the full
    performance prevents a single expressive syllable being reused on a loop."""
    length = len(features)
    short = length <= N
    frames, parents, costs = transitions(speed, short)
    rows = np.arange(len(frames))
    opening, rounding, teeth, speech = features.T
    dif = lambda column, values: (values[:, None] - MODEL[None, :, column])**2
    errors = 5.6 * dif(0, opening)
    errors += .45 * dif(1, rounding) + .42 * dif(2, teeth)
    # A recognisable rest pose matters more in the gaps between phrases.
    errors += (speech[:, None] < .08) * (2.9 * MODEL[:, 0] + .8 * MODEL[:, 2])
    position = np.arange(length, dtype=np.float32)
    if short:
        guide = np.linspace(4, min(181, length * 1.12 + 9), length, dtype=np.float32)
    else:
        phase = (position * .95) % 332
        guide = 6 + np.minimum(phase, 332 - phase)
    errors += (.25 if short else .09) * ((guide[:, None] - np.arange(N)) / 53)**2

    score = errors[0, frames] + .04 * np.abs(frames - 4).astype(np.float32)
    score += 1.8 * MODEL[frames, 0] + .45 * MODEL[frames, 2]
    score[rows % 6 < 3] += 1e5 if short else .7
    ancestry = np.empty((length, len(frames)), dtype=np.int16)
    for i in range(1, length):
        candidates = score[parents] + costs
        selected = candidates.argmin(axis=1)
        ancestry[i] = parents[rows, selected]
        score = candidates[rows, selected] + errors[i, frames]
    state = np.argmin(score + MODEL[frames, 0] * 6 + MODEL[frames, 2] * 2)
    path = np.empty(length, dtype=np.uint8)
    for i in range(length - 1, 0, -1):
        path[i] = frames[state]
        state = ancestry[i, state]
    path[0] = frames[state]
    return path


def encode(positions):
    """First absolute frame, then two signed changes (−2..2) per letter."""
    start = int(positions[0])
    delta = np.diff(positions.astype(np.int16)) + 2
    assert delta.min() >= 0 and delta.max() <= 4
    if len(delta) % 2:
        delta = np.append(delta, 2)
    packed = np.uint8(65 + delta[::2] * 5 + delta[1::2]).tobytes()
    return ALPHABET[start // 32] + ALPHABET[start % 32] + packed.decode('ascii')


def align(request):
    key, path, speed, force = request
    cache = BUILD / 'timing' / (key.replace('/', '-') + '.json')
    signature = hashlib.sha256(path.read_bytes()).hexdigest() + VERSION
    if not force and cache.exists():
        saved = json.loads(cache.read_text())
        if saved[0] == signature:
            return key, saved[1], False
    wave_data = decode(path)
    track = [len(wave_data), encode(match(acoustic_features(wave_data), speed))]
    cache.write_text(json.dumps([signature, track]))
    return key, track, True


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--frames', type=Path, default=RAW)
    parser.add_argument('--audio-dir', type=Path, default=VOICE)
    parser.add_argument('--output', type=Path, default=VOICE)
    parser.add_argument('--jobs', type=int, default=min(os.cpu_count() or 2, 4))
    parser.add_argument('--lesson', action='append', help='Only refresh this realm/qNN, repeatable')
    parser.add_argument('--force', action='store_true', help='Ignore the local cache and rebuild the sprite sheets')
    parser.add_argument('--sheets-only', action='store_true')
    options = parser.parse_args()
    (BUILD / 'timing').mkdir(parents=True, exist_ok=True)
    out = options.output.resolve()
    out.mkdir(parents=True, exist_ok=True)
    frames = raw_frames(options.frames)
    sheets(frames, out, options.force)
    if options.sheets_only:
        return
    face = frames[:, 88:328:4, 150:362:4, 1].astype(np.float32)
    face[:, 34:46, 17:41] = 0  # measure head travel without the mouth
    velocity = np.mean(np.abs(np.diff(face, axis=0)), axis=(1, 2))
    speed = (0, *map(float, velocity.round(2)))
    clips = {}
    for path in sorted(options.audio_dir.glob('*/*.m4a')):
        key = path.parent.name + '/' + path.stem
        if re.fullmatch(r'[a-z][a-z0-9]*/q[0-9]+', key):
            clips[key] = path
    if not clips:
        parser.error('No lesson clips in the requested audio directory')
    index = out / 'mira-frames.js'
    tracks = {}
    if options.lesson:
        missing = set(options.lesson) - set(clips)
        if missing:
            parser.error(f'Unknown lesson keys {missing}')
        if index.exists():
            tracks = json.loads(index.read_text().split(PREFIX, 1)[1].rsplit(';', 1)[0])['tracks']
        clips = {k: clips[k] for k in options.lesson}
    todo = [(k, path, speed, options.force) for k, path in clips.items()]
    renewed = 0
    with ProcessPoolExecutor(max_workers=max(1, options.jobs)) as pool:
        for n, (key, result, changed) in enumerate(pool.map(align, todo), 1):
            tracks[key] = result
            renewed += changed
            if not n % 40 or n == len(todo):
                print(f'{n}/{len(todo)} lesson timings checked ({renewed} regenerated)', flush=True)
    data = {'fps': FPS, 'hz': HZ, 'count': N, 'tile': TILE, 'side': SIDE,
            'tracks': dict(sorted(tracks.items()))}
    js = '/* Offline timing for the original Mira footage. Generated by tools/voice/prepare-motion.py. */\n'
    js += PREFIX + json.dumps(data, separators=(',', ':')) + ';\n'
    with tempfile.NamedTemporaryFile(mode='w', encoding='utf-8', dir=BUILD, delete=False) as temp:
        temp.write(js)
    Path(temp.name).replace(index)
    index.chmod(0o644)
    print(f'{index}: {len(tracks)} lessons, {index.stat().st_size / 1024:.0f} KiB')


if __name__ == '__main__':
    main()
