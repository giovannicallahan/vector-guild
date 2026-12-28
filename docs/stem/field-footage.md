# Original establishing shots and sound

Two short shots were made in the authorized [Google Flow project](https://flow.google.com/u/2/project/7de5a653-a5ce-4a4d-8549-f15b631a6870) on 27 December 2026 using Omni 1.2 Flash. Each used 12 existing credits for one 4-second 1280 × 720 landscape take. The displayed balance went from 1,038 to 1,014. No credits, plans or other services were purchased.

Only original scene descriptions were supplied. No saves, project files, third-party videos, teaching scripts, voices or reference images were transmitted. The lake establishes the setting in M19 at 0–4 seconds. The orchard establishes the attached branch in M16 at 8–12 seconds. The shots are illustrations. The branch's timestamps, measurements, observations, oxygen display, experiments, graphs, assessments and captions come from local code. The orchard shot by itself cannot establish that a particular intervention caused a result.

The delivered files contained audio. Both shipped copies use only the first video stream, without audio or other tracks. The treatment was a stream copy with `-map 0:v:0 -an -sn -dn -map_metadata -1 -c:v copy -t 4 -movflags +faststart`. Originals remain outside the checkout in the private field-flow reference folder. The previous [telescope](observatory-shot.md) is a separate source. The player retains a local diagram or 3D scene when a shot is absent and when the learner requests reduced motion.

| Asset | SHA-256 of original | SHA-256 of local video |
| --- | --- | --- |
| pond.mp4 | c1d800808df07c0428455a82f99e83d15d9be51ae725c126dea1907c74afb7d1 | cd9e6fb70cfc6024f08dd518b3c9f8fa3693ec3670fb25fa3bf957937d93b14a |
| orchard.mp4 | 42a48422f28cff5eda2b302f7c7f377b009674443b38704b9dc00759ef421883 | f6dd9df70fa8283675a4dd9c3a890e3b0e82b613699ea4ea6c63c6b66e792e20 |

## First frame on Android

Before playback, the standalone Android WebView displayed a large generic play symbol in place of the pond. Chrome on the same emulator displayed the pond normally. The player now declares a local poster for both movies. The poster is the first decoded frame at 1280 × 720. The animation, narration and scientific timeline are unchanged. The two posters total 173,091 bytes. `qa/stem/field-voice.cjs --cache` checks their hashes and presence. `qa/stem/field-upgrade.cjs` decodes both with the origin stopped.

To regenerate for comparison, direct the output to a fresh folder with FFmpeg 7.1.

```sh
out=$(mktemp -d)
for shot in pond orchard; do
  ffmpeg -nostdin -n -i "game/films/field/$shot.mp4" -frames:v 1 -q:v 3 "$out/$shot.jpg"
done
```

[Voice sources and measurements](field-voice.md) cover the local reference-matched performance. [Existing recording provenance](field-recordings.md) covers observatory effects. The new field recording contains the game mix as played. No music or replacement narration was added. The two silent local shots and the voice assets remain under review for distribution rights. This record documents production and use in a local build. It does not certify public distribution rights.
