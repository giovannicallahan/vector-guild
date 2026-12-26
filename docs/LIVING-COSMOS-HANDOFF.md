# Mira’s Cosmos 5.1.0 preview

Review branch `codex/living-cosmos` starts from `31fe9ab` (5.0.5). Android version code 55 is reserved in this branch. The public Android links still point to 5.0.5. This handoff describes a preview. Release approval is pending.

## First playthrough

Start with a fresh browser profile and `node qa/preview-site.js`. Open [the local map](http://127.0.0.1:45151/), then **Atlas → Trails → Find a hidden world**. Complete the three missions. Halve the planet’s radius in the experiment and explain the change in starlight. Follow **Find my star** to Dubhe. Try **Observatory → Count the teeth → 3D lab**, pin one run, change the driver and compare the two ratios. Finally, try **Arcade → Soft Landing**.

Read [Exploring Mira’s Cosmos](EXPLORATION.md) for the learning goals, research and a short playtest. These activities have been checked for correctness and navigation. A playtest with learners is still needed to assess enjoyment and transfer to a different example.

## Where to work

- **Maps and navigation.** Core, Applied and Beyond have five universes each. The 19 long campaigns and 131 short voyages now hold 1,574 lessons and 5,510 missions across 150 planets. The 120 new voyages account for 720 new lessons and 2,160 missions. See `game/voyages/`, `game/discovery/` and [Mira’s voice](VOICE.md). Preserve all existing identifiers.
- **Exploration.** Atlas indexes all lessons. Its 46 three-stop trails use existing mission progress to unlock experiments. The nine star charts and observation challenges in My sky use real star positions. Keep previous completions eligible when changing trail assignments.
- **Hands-on activities.** Each planet has a Discovery lab. `game/observatory.js`, `game/films/` and `game/models/` pair 32 narrated demonstrations with 32 controllable models. See [film tools](../tools/films/README.md) before rendering. Rebuilding silent videos requires restoring the narration. `game/arcade/` contains three six-stage games. Quick Run rematches use fresh examples and have no second reward.
- **Graphics.** Eighteen backgrounds have 7,680 × 4,320 sources and separate portrait versions. The moving layer adapts independently to the device. Use `tools/render-skies.js` for the backgrounds. `node tools/render-galaxies.js --expansion` rebuilds the two additional map bundles. Lazy-loaded data URLs keep the textures visible from Android’s local file origin. Preserve restricted file access. Model controls and illustrations also work without WebGL.
- **Audio and installation.** The [soundtrack](../game/music/README.md) now has 38 tracks including 12 new classical pieces. [Offline installation](INSTALL.md) covers web storage. The complete game is large. Check free space and first-install behavior before testing offline. Rebuild the worker with `node tools/build-sw.js` after changing game assets.

## Verification

Run the [repository checks](../.github/workflows/checks.yml) with Node 24. They cover each of the 19 campaign packs and the shared tests. The local run passed 76 pack checks and 104 shared checks including catalog, worker and voice validation. To repeat the additional checks, use Playwright with Chromium and the [film tool dependencies](../tools/films/README.md). Set `PLAYWRIGHT_PATH` and `CHROME_PATH` if needed.

```sh
set -e
node tools/build-catalog.js --check
node tools/build-sw.js --check
node tools/voice-lines.js --check
for suite in expansion galaxy observatory mechanics generated handson courier site-transfer
do
  node "qa/$suite-browser.js"
done
node qa/windows-pwa.js --local
python3 -B tools/films/check.py --narrated
```

- Checked all 150 planet landings and labs at 320 pixels wide and labels across five viewport sizes. Tested all 32 models both with and without WebGL, the caption and seek controls, mission entry and recovery of typed answers. Decoded all 12,288 film frames. Verified Core → Beyond → Applied → Beyond → Core from local files.
- Tested installation, offline restart, film seeking and save restoration in Chrome on macOS. Testing on a physical phone and a Windows PC remains open.
- Tested offline on an Android 16 emulator. Played the first stage of each arcade game, reopened the preview with three stamps intact, and checked the 3D gear lab. A separate rehearsal upgraded a test-signed 5.0.5 installation in place to a test-signed 5.1.0. The synthetic save covered all 30 original planets, 31 solves, 310 XP, 2,780 dust and a resume bookmark. Exports matched after excluding only the backup reminder changed by export. No player data or production certificate was used.

## Next review and release

1. Check memory, heat, navigation, music ducking, resuming and offline storage on a physical phone. Compare Auto and Full detail over repeated map changes. Exercise a real Windows install. Include low storage and WebGL loss in the device review.
2. Run a short learner playtest and review units, accepted answers and spoken wording in the new voyages. Keep the original save IDs, package `com.vectorguild.app` and `file:///android_asset/game/` origin stable. The side-by-side preview uses `com.vectorguild.app.preview` and separate storage.
3. Wait for explicit release approval before merging, tagging, deploying or requesting production signing. Recheck the current main and version code. Follow [Android releases](ANDROID-RELEASE.md) with the protected environment. Verify the certificate and checksum, then update download links to the published asset. For the website, check the current pinned source in [the Pages repository](https://github.com/giovannicallahan/miras-cosmos) before updating it. Keep the legacy save-transfer site reachable. Never distribute the preview APK as a production update.
