# Mira’s field lesson narration

The 21 introductions use 84 new spoken lines. Each [caption](../../game/stem/field/voice.js) is exactly the line performed in one four-second slot. The [local asset index](../../qa/stem/field-voice-manifest.json) pins each installed M4A and its four captions, joined with a single LF between lines. Only the caption script and [AAC recordings](../../game/films/field/) belong in the game. The teaching packet, original performances, synthesis models, comparison audio, logs and answer keys stay out of this media bundle.

## What the player hears

The first scene uses the eight milligram-per-litre sunset reading. Mira asks about the direction at dawn without giving a final measurement or loss rate. In the second pond lesson, both records support a comparison and the greater range is left open. The telescope, optics and orchard clips ask for a prediction before showing any resulting allocation, replacement optical path or conclusion about the fruit photograph. The programming lesson distinguishes an illustrated example from a new trace.

Every line was auditioned, including *photosynthesis*, *respiring*, *extreme ultraviolet*, *eighteen*, *thirty-six* and *one tenth*. The oxygen and range recordings were compared to the existing welcome and a converted Statistics lesson. These checks are an internal production review. Final listening approval remains with the project owner.

## Production and verification

The source script takes text from the game captions. Local Kokoro v1.0 performs each line in American English with `af_heart` at 0.95 speed. The existing [Statistics producer](../../qa/stem/voice-production.py) preserves a 24 kHz WAV, then adds 150 ms of silence on each side in a lossless ALAC intermediary. The [existing converter](../../tools/voice/retimbre.py) applies OpenVoice V2 once to that guarded input using the original welcome as its reference. Clean voices and matched voices have separate locations. Nothing from a matched performance feeds a new conversion.

The production gate compares the welcome, a known Binomial film, its source, its converted first line and the converter code with the earlier local studio records. The model, voice bank, converter settings and weights are checked before use. All models remained local. No system voice, outside synthesis service, music or effects were added to these recordings.

Each matched take retains short lead and tail margins before the mixer applies fades and gain matching. No playback-speed changes or cuts to spoken words were needed. Each master contains exactly 352,800 mono samples at 22,050 Hz. The AAC container declares a 16.000 second stream.

| Check | Result |
| --- | --- |
| Installed M4As | 21 files, 1,955,915 bytes |
| Playback loudness | −20.5 to −19.9 LUFS integrated |
| Highest true peak | −1.5 dBTP |
| First active samples in each slot | 0.1271 to 0.1912 s |
| Last active samples in each slot | 1.2774 to 3.3172 s |
| Minimum source and conversion envelope correlation | 0.9541 |
| Minimum decoded and master waveform correlation per slot | 0.996436 |

Active sample timing uses a 0.009 full-scale threshold. Similarity checks guard against missing, substituted or shifted clips. They do not independently establish speaker identity.

[The browser probe](../../qa/stem/field-voice.cjs) ran on installed Chrome and Playwright WebKit with disconnected profiles. It played the installed bytes as local blobs, sought into each of the four cues, checked the matching text, paused, reached the end and rewound. The 21 tracks passed in each engine. Chrome reported 16 s and WebKit reported 15.95066 s for the blobs. This 49 ms difference is in trailing silence. The player should use its ended event to finish the 16-second timeline. The checks are independent of player integration, cache upgrades and physical phone tests.

Private evidence is under `../field-voice/observation`, `../field-voice/offline-chromium-EkW2LM/check.json` and `../field-voice/offline-webkit-yRXFdg/check.json`. The observation directory preserves clean and guarded performances, matched outputs, normalized WAV masters, export copies, single-conversion receipts and four-slot reports.

## Local reproduction

From the source checkout, point `KOKORO` to the existing local model and voice-bank directory, `MODEL` to the verified studio directory with OpenVoice and its Python environment, and `FFMPEG` to the installed executable. The previous `../voice-restore/guard` records are required for production provenance. Use a new take name for changed text. The example below checks the completed take without changing files.

```sh
set -- M19 M21 M20 M16 M17 M18 M09 M01 M06 M02 M03 M04 M05 M07 M08 M10 M11 M12 M13 M14 M15
"$MODEL/.venv/bin/python" -B tools/stem/field-voice.py check observation "$@"
"$MODEL/.venv/bin/python" -B qa/stem/field-voice-audit.py --take observation
node qa/stem/field-voice.cjs
```

A machine with PyAV, NumPy and FFmpeg can run the audio audit without `--take` to omit private source checks. Set `PLAYWRIGHT_PATH` to the installed Playwright package and use `STEM_ENGINE=chromium` or `STEM_ENGINE=webkit` and `--browser` for the disconnected test. The integrated `--cache` check passed for all 21 installed tracks plus their captions. It also inspected the ISO media handlers for the pond and orchard establishing shots. Each contains one video track with no embedded sound.

To build a fresh take locally, use `source` in the Kokoro environment, then `convert` and `master` in the studio environment. Pass the same new take name and lesson IDs to each operation. Audition the staged M4As before using `install`. Installed files are created exclusively, and existing files must already match. The independent audit’s `--issue` option requires the full matched take and creates a new manifest only when none exists.

This workflow assumes the existing authorized local project materials. Keep the welcome, comparison recordings and source performances private. Public distribution rights for the voice, bank and reference were outside this check.
