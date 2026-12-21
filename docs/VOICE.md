# Mira’s lesson recordings and animation

In MathCosmos 4.7.2, **Hear Mira** plays a lesson-specific recording on each of the 788 learn missions in the original campaigns. The 66 short lessons added in 4.7.1 have their own written instructions. Practice and unseen challenges use the existing device narration where available.

The game reads AAC files at `game/voice/<pack>/<id>.m4a`. Android includes them in the APK. On the web the browser requests one recording when the learner presses play. If the recording cannot play, the game offers the device voice or text. The film, portrait and voice are of Mira, the game's fictional navigator.

## How the animation works

`game/mira-briefing.js` shows the speaker, current lesson, controls and optional transcript. `game/mira-motion.js` draws a sequence of whole frames from Mira’s eight-second welcome. The eight WebP sheets hold 193 poses. The motion follows the audio clock through pause, resume and seeking. The runtime needs no speech model, server, microphone or generation service. Reduced motion, device narration and failed animation loads use a still portrait.

`tools/voice/prepare-motion.py` scores short windows of speech against annotated mouth shapes, penalizing large changes of pose. Each recording gets a separate path through the same frames at 24 fps. This approximates articulation and reuses gestures. It cannot reproduce every consonant exactly. The paths live in `game/voice/mira-frames.js`. A new source performance requires new pose annotations.

## Rebuilding offline

Use the **original recordings** as the source. Running voice conversion twice on the same recording degrades speech. The 4.7.2 build used Python 3.12, PyTorch 2.16.0, NumPy 2.5.5, SciPy 1.18.1, PyAV 19.1.0 and Pillow with WebP support. The audio and model stay on the build machine.

1. Place the [OpenVoice source](https://github.com/myshell-ai/OpenVoice/tree/74a1d147b17a8c3092dd5430504bd83ef6c7eb23) under `build/mira/studio/OpenVoice`. Obtain `config.json` and `checkpoint.pth` from the [OpenVoice V2 converter](https://huggingface.co/myshell-ai/OpenVoiceV2/tree/main/converter). Store them as `build/mira/studio/config.json` and `build/mira/studio/converter.pth`. The renderer checks both file hashes. Keep these local dependencies outside the game.
2. Export the original v4.7.1 files to a clean build folder. The converter reads the reference directly from `game/orbit/mira-welcome.mp4`. Set `--device cpu` for machines without Apple Metal.
3. Inspect the recordings and the validation log. Installation refuses a partial set or a locally edited recording. Retain the original audio for future rebuilds.

```sh
mkdir -p build/mira/base
git archive v4.7.1 game/voice | tar -x -C build/mira/base
PYTHONPATH=build/mira/studio/OpenVoice python3 tools/voice/retimbre.py \
  --model build/mira/studio --device mps \
  --input build/mira/base/game/voice --output build/mira/audio
python3 tools/voice/install-recordings.py --input build/mira/base/game/voice --output build/mira/audio --install
python3 tools/voice/prepare-motion.py --jobs 3
node tools/build-sw.js
node tools/voice-lines.js --check
node qa/mira-briefing.test.js
node qa/mira-motion.test.js
```

The converter writes SHA-256 digests for the input, reference and output, then checks the decoded AAC’s duration, peak and volume envelope. These checks detect large timing changes or lost speech. Listen to samples as well, especially formulas. The protected APK build keeps the synchronized files unchanged.

## Changing a script

The original performance used Kokoro v1.0 with `af_heart` at 0.95 speed. `node tools/voice-lines.js <pack> lines.json` exports the actual lines. `tools/voice/speak.py` verbalizes notation. Use `tools/voice/render.py` with kokoro-onnx in a fresh staging directory, then run the converter with `--lesson found/q01` (for example) on the new source. Update the corresponding audio and text hash in the pack manifest together. Regenerate `node tools/voice-lines.js --index`, then the timing file with `--lesson found/q01`, the service worker and the checks above. Never record over the only copy of the source.
