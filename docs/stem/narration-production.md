# Mira’s recorded narration

All 105 Statistics films and the earlier dilution film now use the local Mira conversion workflow. The two Frequency Tables feedback lines use the same reference. This report supersedes the original Samantha audio notes in [Statistics production](stat-films.md), [the integration review](media-review.md) and [the chemistry prototype](film.md). Those notes retain the previous measurements for comparison.

## What changed

The Statistics production scripts in the private `stats-film-work` directory made Samantha AIFF files with macOS `say`. The `voice` function in `build.py` assembled those lines into the new MP4s. The chemistry prototype's `release.py` used its own four AIFF excerpts in `audition`. Both sets bypassed the existing lesson voice conversion workflow. The movie already contained the other narrator. The Statistics film shelf in `cinema.js` and city route in `ui.js` both call `MCObservatory.mountFilm` to play it. The parallel speech-routing changes address device fallback, controls, mute and missing assets.

The original `game/orbit/mira-welcome.mp4` is byte-identical at `c9dcb2a`, `76e8353`, the working checkout and the reference in the prior voice ledger. Its SHA-256 is `eac5c57494542d304475a87ab2a189251943fd493583eafcb29af970938ef4d9`. The clean source and converted Binomial cue matched the earlier conversion log. All 788 campaign recordings, 786 short voyage recordings and 32 original narrated films matched the earlier local studio outputs.

## Production

1. Preserved 106 original MP4s in `../voice-restore/original/` and matched their Git objects against `76e8353`. Preserved the four caption times and texts from each catalog in `original.jsonl`.
2. Started from each caption using the pronunciation rules in `tools/voice/speak.py`. None of these 424 texts duplicated a classic film cue. Added two separately scripted feedback lines. Used local Kokoro v1.0, `af_heart`, American English, speed 0.95. Kept every clean 24 kHz WAV in `../voice-restore/performance/`.
3. The first audition exposed weak opening consonants in *Group* and *Type seven*. The final pass uses the same clean Kokoro WAVs, adding 150 ms of silence on both sides before voice conversion. The staging M4As contain lossless ALAC. This also avoids a local `afconvert` failure. The early experiments remain outside the game.
4. Converted each final source once with the repository's `retimbre.py`, local [OpenVoice V2 source revision](https://github.com/myshell-ai/OpenVoice/tree/74a1d147b17a8c3092dd5430504bd83ef6c7eb23), verified converter/configuration hashes, the welcome performance and the existing isolated Python environment. The final jobs ran on Apple Metal. No existing Mira performance or Samantha file was used as input speech. All voice processing stayed local.
5. Trimmed the extra silence, retained small breaths, matched phrase levels and added short edge fades. The 16-second PCM masters use mono 22,050 Hz. Ten of 424 film cues needed a pitch-preserving tempo adjustment to fit within their four-second slots. The maximum was 1.22731× for Pearson, cue two. None of the four Frequency lines needed tempo changes.
6. Preserved the 104 other Statistics video bitstreams and the dilution video bitstream. The assembly step maps only the original H.264 picture and the new AAC track. The integration lead combined the independently rendered Frequency picture with `../voice-restore/guard/tracks/frequency.wav`, and encoded the separate hint and recovery lines. No scratch audio remains in these films.

The working folders `guard/performance/`, `guard/base/`, `guard/revoiced/`, `guard/tracks/` and `guard/reports/` under `../voice-restore/` preserve each stage. `guard/revoiced/verification.jsonl` links each normalized source to the reference and converted clip. The final installation ledger `../voice-restore/verified.jsonl` includes the separately integrated Frequency film. The intermediate Frequency mux in the staging area still uses the older picture. Use the game MP4 and final installation ledger to verify the integrated picture.

## Quality checks

| Check | Observed |
|---|---|
| Catalog and embedded audio | 106 films, 424 captioned cues, one AAC stream per film |
| Picture | 384 frames at 24 fps per title, 16 seconds |
| Cue timing in the narration masters | Detected speech began 111–189 ms into each slot and ended by 3.729 s |
| Conversion envelope | Lowest source-to-converted envelope correlation 0.9556 |
| Delivered movie audio | Lowest individual cue correlation with its master 0.997461 |
| Frequency | Decoded AAC to master correlation 0.999975, lowest individual cue 0.999971 |
| Hint and recovery | Both under 4.8 s, decoded correlations above 0.9997 |
| Field audio | Six independent licensed recordings, see [sources and edits](field-recordings.md) |

The [production utility](../../qa/stem/voice-production.py) separates generation, conversion, muxing, installation and verification. The [independent audit](../../qa/stem/voice-production-audit.py) decodes the installed tracks again through FFmpeg, reads each caption and offset, checks waveform alignment against the PCM masters and compares the runtime approval map with the files. A correct digest and waveform confirm the asset and timing. They cannot decide whether the voice sounds like Mira to a listener.

I auditioned the welcome, introductory clips from Foundations, Statistics and Mechanics, the telescope voyage and the original Binomial film. I also listened to the restored Frequency Tables, both feedback lines, Mode, Quartiles, Pearson, Normal, Intervals, Bayes, Covariance, Paired, Categorical, Posterior, Credible, Convergence, Validation, Interpretation and dilution. “Type seven,” “negative one,” “one point nine six” and “three fifths” agreed with their captions. The welcome retains more room sound than the close-miked teaching lines. This was a listening sample. Shifu’s final judgment on voice and delivery remains open.

**Local comparison.** `../evidence/Mira-listening-comparison.m4a` runs 1 minute 44 seconds with eight marked chapters and at least one second of silence between tracks. The accompanying Markdown file gives timestamps. At 00:21 and 00:39 compare the old and new Frequency scripts. At 01:17 and 01:35 compare the two readings of the multiplier 1.96. Chapter waveform correlations exceed 0.9997. No voice was generated for the comparison.

## Repeating the checks

Use the existing studio Python environment with PyAV and NumPy, an installed FFmpeg executable in `FFMPEG`, and the original checkout with private build logs in `LEGACY`. Run from the source root. The audit reads existing evidence files. Its optional `--build` switch is only for a fresh comparison directory.

```sh
python3 -B qa/stem/voice-production-audit.py --legacy "$LEGACY" --final
python3 -B qa/stem/voice-production-audit.py --legacy "$LEGACY" --apk ../android-check/builds/frequency-plain-rk8247rc/Miras-Cosmos-Visual-QA.apk
```

The final private [visual QA package](../../../android-check/builds/frequency-plain-rk8247rc/Miras-Cosmos-Visual-QA.apk) is 846,256,241 bytes. Its SHA-256 is `03eed0e61aed86281837f419954165f55de7ea22f177fbe4d73debf234181ade`. I verified all 3,284 game assets and the 2,255-file media check against the working game tree. Every packaged game file and the activity source matched Git objects at `92d3e32` in an [independent archive check](../../../android-check/builds/frequency-plain-rk8247rc/frequency-verification.json). The new Frequency render separates labels before the table appears. Its encoded audio packets are identical to those at `2821282`. Only the five development preview files were omitted. The package contains exactly one DEX. Its bytes match the uninstrumented Java build and the activity source matches the checkout. The package uses one Android Debug signer under v1, v2 and v3 and has no Internet permission. This test identity is separate from the public game and cannot update the public app. There was no production signing or installation on the user's device by this audit.

The earlier instrumented test APK in `depth-4kzmw576` also passed its 3,283-asset check at the time. It predates the telescope viewer and mixer fixes. Its SHA-256 was `f87b5767927af706dbfedd76eef31ff8fe6e7edda6c32d963a7482a040daef61`.

## Local and installable asset review

A fresh [cue inventory](../../../evidence/voice-routing-inventory-skcRy7/cues.json) contains 2,129 cues on 1,715 distinct paths. All cue file hashes matched the game. All 106 changed films have verified replacements. This count also includes historical recordings for retired lessons. The source tree retains those recordings for older saves. Run `node qa/stem/voice-routing-inventory.js --inventory --require-all` to produce a new list without editing the installed approval map.

The independent media check enumerated the complete game directory and compared it with the cue list. Its 139 MP4s and 1,582 M4As account for every narrated path and six [field recordings](field-recordings.md). PyAV found exactly one audio stream per container. Hashes of the concatenated encoded audio packets matched none of the 106 previous film tracks or the private listening comparison. A second check found zero whole-file matches among 1,966 distinct hashes of the previous films, scratch and intermediate material, WAV masters and listening comparison. No unidentified audio headers, model files, embedded audio data URLs or scratch reference paths appeared. `films/statistics/comparison.mp4` is the Model Point lesson on model comparison. All 38 existing music files remain unchanged from the pre-Atlas checkout.

The verified service worker `382fa2dd791d` indexes 1,690 files. All 147 offline movie, feedback and field paths matched the cache manifest, including the original welcome. The 1,574 older campaign and voyage briefings are part of the Android assets. The browser loads them on demand. The web installer and the player use same-origin requests. The game links to external reading, recordist and license pages on player action. It makes no direct request for network voice generation. The optional accessibility reader requires a local English voice. This was a review of the app’s requests and voice selection. An operating system’s implementation of a voice service is outside the game.

The Android manifest declares no Internet permission. The host intercepts resources outside the packaged game directory and can hand off a user-initiated HTTPS link to an external browser. The direct build script copies the game tree and Gradle syncs it, each excluding development previews. A future stray file under `game/` could therefore enter a build. Keep comparison recordings, clean performances, models and other private materials outside that tree. Optional Android `VOICE_COMPACT` re-encodes older briefing files in a build copy. The audited debug package left compaction off.

See [playback checks](field-playback.md) for the observed browser controls, failure recovery, seek behavior and telescope transitions. `node tools/build-sw.js --check` validates the cache manifest. The media map and worker are both tracked in the checkpoint. No release was produced or authorized by this check.

## Before sharing

Keep the comparison, voice samples, models and reference local. The comparison includes earlier macOS scratch narration. The installed OpenVoice project carries its MIT license. This production check did not establish public distribution permission for the welcome voice, Kokoro voice bank or scratch narration. Confirm those rights separately before publishing. Retain the [field recording credits](field-recordings.md) with the six effects.
