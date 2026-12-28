# Where did the color go?

**Audio update.** The Samantha track, 48 kHz measurements and MP4 digest below describe the original prototype. [Mira’s narration restoration](narration-production.md) preserves the four cues and picture and replaces that voice.

`game/films/dilution.js` defines `window.MCDilutionReel`. Its four timed cues, visual descriptions and offline stills belong to `chemistry.solutions.dilution`. The original 32 reels keep their identifiers. The in-game Observatory player provides the transcript, captions, transport, mute and replay. The lesson host displays the still descriptions. No film interaction changes mastery.

| Start | Narration | Visual evidence | Still frame |
| --- | --- | --- | --- |
| 0 s | Here’s Mira’s blue sample. The drain is closed. | A gold padlock and label mark the drain on the low-filled tank. | 62 |
| 4 s | Pure water flows in. Watch the level rise. | An upper nozzle supplies a clear stream and the liquid rises. | 148 |
| 8 s | The sample mixes into one even shade. | The blue plumes blend into a uniform sample. | 204 |
| 12 s | At the same viewing depth, the blue looks lighter. | Brackets highlight matched regions of the before and after views. | 348 |

The four stills use the same camera and fluid states as their corresponding movie frames. The poster is a 768 × 432 version of frame 148. Nothing in the film reports a measured amount, reveals the number of dye units or scores the prediction. Voice output uses the local macOS Samantha voice for this isolated prototype. The voice was rendered to files without playing it on the computer. There is no music. Recheck voice permissions or replace this scratch narration before considering distribution.

## Visual interpretation

The original C++ scene uses the game’s `tools/films/models.hpp` and `stage.hpp` for the sky field, 3D geometry, lighting and camera. Circular rims follow regular edge loops. The hardware uses swept, beveled surfaces with explicit normals. The glass and liquid use orthographic ray intersections with the tank walls and moving surface. These choices follow the Blender manual’s discussions of [mesh structure and normals](https://docs.blender.org/manual/en/5.2/modeling/meshes/structure.html) and [keyframe interpolation](https://docs.blender.org/manual/en/3.4/animation/keyframes/introduction.html). A bounded cubic ease controls entry, camera moves and the comparison. Both final views share the same radius, elevation, lighting and observation chord.

The animated tracer uses an 84 × 84 axisymmetric finite-volume grid. Equal intervals of squared radius and normalized height give cells of equal volume. The prescribed streamfunction directs inflow and recirculation. Advection and diffusion exchange dye across shared faces in equal and opposite amounts. The incoming water contains no dye. The walls and drain never exchange dye. The model tracks a normalized tracer, and the comparison settles to the exact homogeneous endpoint. The maximum deviation in total normalized dye during this render was 0.000002694. The prescribed flow, stylized surface ripples and apparent mixing time illustrate a process. They cannot predict fluid dynamics or real mixing rates.

The [IUPAC definition of the Beer–Lambert law](https://goldbook.iupac.org/terms/view/B00626/pdf) identifies concentration and optical path length as factors in absorbance under specified conditions. The comparison holds that path constant. Film colors are illustrative, with channel-dependent attenuation under a common simulated white light. They cannot be used to infer a concentration from a display. A single blue scale changes in lightness, following [ColorBrewer’s sequential scheme guidance](https://colorbrewer2.org/learnmore/schemes.html). The level, labels, voice, descriptions and the lab’s data give independent cues. W3C guidance on [captions](https://www.w3.org/WAI/media/av/captions/) and [transcripts](https://www.w3.org/WAI/media/av/transcripts/) informed the matching timed words and separate visual descriptions.

## Verification

The local source branch is `stem/solutions-lab`, based on `c9dcb2a`. The MP4 SHA-256 is `0c290b9b652bd3e0289cef2086264b6cff1ccfe68da47446832c340f769534d0`.

- The repository’s narrated film decoder checks passed for 384 frames at 24 fps, 1280 × 720, 16.00 seconds, H.264 High 3.1 4:2:0, fast start and one mono 48 kHz AAC track.
- The decoded voice is audible within each four-second cue without crossing into the next. Independent inspection found speech from 0.39–3.28, 4.36–7.18, 8.36–10.65 and 12.36–15.16 seconds. The words match the captions.
- The four stills differ from the matching decoded frames by under two code values per RGB channel on average. The final center regions averaged RGB (19, 73, 235) before and (54, 130, 243) after. The complete seven-file lesson media package uses 3,321,424 bytes.
- A file-based, offline player fixture at 390 × 844 passed in headless Chrome and Playwright WebKit 2413 using disposable profiles. The checks covered metadata, playback, pause, captions, all transcript seeks, end, replay and source disposal. These are component checks. Android hardware and Safari were outside this film test.

## Local reproduction

The private `CosmosSTEM/film-work` directory beside the checkout retains the original renderer `dye.cpp`, production compositor `release.py`, four recorded narration files, `verify.py`, `check.html` and `qa.cjs`. Work from there on macOS. Use fresh names for new renders. Python needs NumPy and Pillow with WebP support. Set `FFMPEG` to the installed FFmpeg binary and `PWCORE` to a compatible Playwright module. No test needs a player save.

```sh
clang++ -std=c++17 -O3 -Wall -Wextra -ffast-math -I../source/tools/films dye.cpp -o dye-rerun
python3 -B release.py dye-rerun rerun
python3 -B verify.py rerun
python3 -B verify.py
node qa.cjs chrome
node qa.cjs webkit
```

The first verification reads a new render. The second checks the actual game assets. The Chromium test mutes system output for its own process and the WebKit test mutes its video element. The files `chrome-lvJ7Jx/water.png`, `webkit-ULURBF/water.png` and `release-QA.txt` record component evidence for this cut.
