#!/usr/bin/env python3
"""Revoice existing MathCosmos lessons locally while preserving their timing.
Use the original narration as input, never the output of a previous conversion.
See docs/VOICE.md for the local dependencies and verification steps.
"""
import argparse
import hashlib
import json
import os
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import av
import numpy as np
import torch
from scipy.signal import butter, sosfiltfilt, stft, istft
from scipy.ndimage import gaussian_filter
from torch.nn import functional as F

ROOT = Path(__file__).resolve().parents[2]
HZ = 22050
HOP = 256
MODEL_SHA = '9652c27e92b6b2a91632590ac9962ef7ae2b712e5c5b7f4c34ec55ee2b37ab9e'
CONFIG_SHA = '9dfff60350b8c63f2c664efd92a61b2516efb22671466960f0e5dfebd881fa47'


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read(path):
    with av.open(str(path)) as media:
        resampler = av.AudioResampler(format='fltp', layout='mono', rate=HZ)
        frames = [s.to_ndarray()[0] for frame in media.decode(audio=0) for s in resampler.resample(frame)]
        frames.extend(s.to_ndarray()[0] for s in resampler.resample(None))
        return np.concatenate(frames)


def reference(film):
    # Trim the cabin tone before/after the line. Estimate the steady background
    # from quiet frames so it is not interpreted as a feature of Mira's voice.
    samples = read(film)
    x = sosfiltfilt(butter(6, 115, 'highpass', fs=HZ, output='sos'), samples)
    x = x[round(.425 * HZ):-round(.4 * HZ)]
    _, _, bins = stft(x, HZ, nperseg=1024, noverlap=896)
    floor = np.percentile(abs(bins), 18, axis=1)
    mask = np.maximum(.2, 1 - 2.1 * floor[:, None] / np.maximum(abs(bins), 1e-7))
    clean = istft(bins * gaussian_filter(mask, (.4, 1.5)), HZ, nperseg=1024, noverlap=896)[1]
    return clean * (.84 / np.max(abs(clean)))


def features(samples):
    x = torch.as_tensor(samples, dtype=torch.float32).reshape(1, -1)
    padded = F.pad(x, (384, 384), mode='reflect')
    bins = torch.stft(padded, 1024, HOP, 1024, torch.hann_window(1024), center=False, return_complex=True)
    return (bins.abs().square() + 1e-6).sqrt()


def load(folder):
    # OpenVoice uses two legacy JIT decorators. Eager execution works on
    # installations that have retired torch.jit.script.
    if not hasattr(torch.jit, 'script'):
        torch.jit.script = lambda fn: fn
    from openvoice.models import SynthesizerTrn
    config, weights = folder / 'config.json', folder / 'converter.pth'
    if digest(config) != CONFIG_SHA or digest(weights) != MODEL_SHA:
        raise ValueError('Unexpected OpenVoice V2 converter or settings')
    model = SynthesizerTrn(0, 513, n_speakers=0, **json.loads(config.read_text())['model'])
    model.load_state_dict(torch.load(weights, map_location='cpu', weights_only=True)['model'])
    model.eval()
    for layer in model.modules():
        if hasattr(layer, 'weight_g'):
            torch.nn.utils.remove_weight_norm(layer)
    return model


def encode(path, samples):
    with av.open(str(path), mode='w', format='ipod') as out:
        stream = out.add_stream('aac', rate=HZ)
        stream.layout = 'mono'
        stream.bit_rate = 48000
        for offset in range(0, len(samples), 16384):
            block = np.ascontiguousarray(samples[offset:offset+16384][None, :], dtype='float32')
            frame = av.AudioFrame.from_ndarray(block, format='fltp', layout='mono')
            frame.sample_rate = HZ
            frame.pts = offset
            for packet in stream.encode(frame):
                out.mux(packet)
        for packet in stream.encode():
            out.mux(packet)


def profile(x):
    n = HZ // 10
    return np.sqrt(np.mean(x[:len(x)//n*n].reshape(-1, n) ** 2, axis=1))


def finish(dest, src, output, record):
    if not np.isfinite(output).all() or abs(len(src) - len(output)) > HOP:
        raise ValueError(f'Invalid render for {dest}')
    peak = float(np.max(abs(output)))
    if peak < .02:
        raise ValueError(f'Quiet render for {dest}')
    level = np.sqrt(np.mean(src ** 2) / np.mean(output ** 2))
    output *= min(.84/peak, level*1.05)
    dest.parent.mkdir(exist_ok=True, parents=True)
    temp = dest.with_suffix('.part')
    encode(temp, output)
    decoded = read(temp)
    a, b = profile(src), profile(decoded)
    n = min(len(a), len(b))
    corr = float(np.corrcoef(a[:n], b[:n])[0, 1])
    record.update(output=digest(temp), seconds=round(len(decoded)/HZ, 3),
                  delta_ms=round((len(decoded)-len(src))*1000/HZ, 2),
                  envelope=round(corr, 4), peak=round(float(np.max(abs(decoded))), 4))
    if not (abs(record['delta_ms']) < 60 and corr > .78 and 0.03 < record['peak'] < 1.08):
        raise ValueError(f'Audio verification failed for {dest}: {record}')
    os.replace(temp, dest)
    return record


def prepare(file):
    torch.set_grad_enabled(False)
    samples = read(file)
    return samples, features(samples), digest(file)


@torch.no_grad()
def run():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--input', type=Path, required=True)
    ap.add_argument('--output', type=Path, required=True)
    ap.add_argument('--model', type=Path, required=True)
    ap.add_argument('--film', type=Path, default=ROOT/'game/orbit/mira-welcome.mp4')
    ap.add_argument('--device', choices=('cpu', 'mps'), default='cpu')
    ap.add_argument('--lesson', action='append', help='pack/id to process, repeatable')
    args = ap.parse_args()
    if args.input.resolve() == args.output.resolve():
        ap.error('Use a separate output folder.')
    torch.set_num_threads(2)
    files = sorted(args.input.glob('*/q*.m4a'), key=lambda f: (f.parent.name!='found', f.as_posix()))
    if args.lesson:
        files = [p for p in files if p.relative_to(args.input).with_suffix('').as_posix() in args.lesson]
    if not files or not args.lesson and len(files) != 788:
        raise ValueError('Expected the original lesson set')
    args.output.mkdir(parents=True, exist_ok=True)
    log = args.output/'verification.jsonl'
    previous = {v['name']: v for v in (map(json.loads, log.read_text().splitlines()) if log.exists() else [])}
    stamp = digest(args.film)
    net = load(args.model)
    target = net.ref_enc(features(reference(args.film)).transpose(1, 2)).unsqueeze(-1).to(args.device)
    # Keep the reference encoder on CPU. Its recurrent layers need no GPU.
    for module in (net.flow, net.enc_q, net.dec):
        module.to(args.device)
    queue = []
    for f in files:
        name = f.relative_to(args.input).as_posix()
        old = previous.get(name, {})
        dest = args.output/name
        if (old.get('film') == stamp and old['input'] == digest(f) and dest.exists()
                and old['output'] == digest(dest)):
            continue
        queue.append(f)
    start = time.monotonic()
    print('Rendering',len(queue),'lessons on',args.device,flush=True)
    pending = []
    with ThreadPoolExecutor(4) as pool, log.open('a') as out:
        def collect():
            record = pending.pop(0).result()
            out.write(json.dumps(record)+'\n')
            out.flush()
        ahead = [pool.submit(prepare, f) for f in queue[:3]]
        for i, f in enumerate(queue):
            if i+3 < len(queue):
                ahead.append(pool.submit(prepare, queue[i+3]))
            samples, spec, source_hash = ahead.pop(0).result()
            name = f.relative_to(args.input).as_posix()
            src = net.ref_enc(spec.transpose(1, 2)).unsqueeze(-1).to(args.device)
            n = spec.size(-1)
            # A few reusable padded sizes avoid compiling a new Metal graph for
            # every recording. The mask retains the true end of the utterance.
            padded = F.pad(spec, (0, -n % 1024)).to(args.device)
            length = torch.tensor([n], device=args.device)
            torch.manual_seed(int(source_hash[:8], 16))
            result = net.voice_conversion(padded, length, src, target, tau=.16)[0][0, 0, :n*HOP]
            data = result.cpu().numpy().copy()
            record = dict(name=name, input=source_hash, film=stamp)
            pending.append(pool.submit(finish, args.output/name, samples, data, record))
            if len(pending) >= 5:
                collect()
            if i < 3 or (i+1) % 10 == 0:
                print(i+1, name, round(time.monotonic()-start, 2), 's elapsed', flush=True)
        while pending:
            collect()
    print('Verified',len(files),'lessons',flush=True)


if __name__ == '__main__':
    run()
