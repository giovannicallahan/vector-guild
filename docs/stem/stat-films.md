# Statistics film production

Each permanent city slug maps to a film object in `game/films/statistics/reels.js` and to the concept ID `math.statistics.<slug>`. Four English cues start at zero, four, eight and twelve seconds. The MP4, poster and four illustrated frames are local. The matching visual descriptions and cue text enable a readable alternative. Viewing a film carries no score. Travel is unnecessary.

## Foundations and the first investigation

| Film | What the animation demonstrates | Scope or caution |
| --- | --- | --- |
| Cases | Each request occupies one row. The wait column compares 5, 8 and 3 minutes. | Request IDs identify observations. They have no quantitative scale here. |
| Variables | Dome numbers identify stations. Waiting durations can be added. | The two waits are consecutive parts of one visit. |
| Scales | Station names, ordered cloud ratings, equal Celsius increments and elapsed-time ratios. | Ordinal gaps need no numerical interpretation. A Celsius reference zero differs from the absence of a duration. |
| Population | Two simple random draws from twenty stations give three and two alerts among six. | Fixed seeds 3 and 12 illustrate sampling variation. Neither sample necessarily reproduces the exact population fraction. |
| Bias | A day-only recruitment plan fails to cover the night shift. | Recruiting from both shifts addresses coverage. Nonresponse can remain. |
| Design | Crews choose a filter, then receive assigned filters in a separate experiment. | Experience is a plausible confounder. Randomization does not guarantee exact balance. |
| Ethics | Voluntary participation, continued access, removing names and withholding a sparse breakdown. | A small cell can still expose a respondent. This example is not a universal suppression policy. |
| Frequency | Ten requests appear in order A, B, A, C, B, A, B, A, C, A. Those same cards move into groups and then table rows. Bar heights remain unknown for prediction. | No early total, percentage or winner is displayed or announced. A, B and C identify unordered categories. |

The classification, sampling and design examples follow [Penn State STAT 200, Collecting Data](https://online.stat.psu.edu/stat200/Lesson01). The scale examples and category counts use [OpenStax, Frequency, Frequency Tables, and Levels of Measurement](https://openstax.org/books/introductory-statistics-2e/pages/1-3-frequency-frequency-tables-and-levels-of-measurement). The privacy vignette is informed by [ASA Ethical Guidelines for Statistical Practice](https://www.amstat.org/docs/default-source/amstat-documents/EthicalGuidelines.pdf). All records and crews shown here are fictitious.

## Media checks and reproducibility

- The first eight clips have 3,072 frames and 128 seconds of narration with visual demonstrations. Their six media assets per concept plus the manifest occupied 8,149,130 bytes at this checkpoint.
- The original repository film decoder was run with nested asset IDs and the poster time provided in memory. A separate pass decoded every frame and checked the actual stills against the film, narration activity and silence at cue boundaries, audio peaks, distinct MP4 digests, frame dimensions and timing. The later run passed every cut after a transient decoder failure on the first run.
- Each clip uses H.264 at 1280 × 720 and 24 frames per second, one 48 kHz AAC voice track and a fast-start index. Poster and stills correspond to frame 78 and frames 78, 174, 270 and 366. Narration is the local macOS Samantha voice. Confirm distribution rights or substitute final approved narration before public release.
- Offline tests ran in new headless Chrome and Playwright WebKit profiles at 390 × 844. All eight loaded the local film, poster, captions, transcript and four stills. Tests sought transcript cues, played and disposed each film, and checked end and replay for Frequency Tables. These checks use an isolated player fixture. They do not establish real Safari or Android device performance.

The private build directory `CosmosSTEM/stats-film-work` contains the scene code, narration sources, no-overwrite packaging utility and QA. The first evidence is in `qa08b/verified.json`, `webkit-zx1snA/evidence.json` and `chromium-RJlLAa/evidence.json`. From that directory use a new output name for each run. Set `FFMPEG` to an installed FFmpeg executable with x264 and AAC support and `PLAYWRIGHT_PATH` to a compatible local Playwright module.

```sh
python3 -B build.py review-frequency frequency
python3 -B catalog.py review-catalog
node browser.cjs webkit
node browser.cjs chromium
```

The rendering command writes into a new directory. It does not change the shipped catalog. The browser checks use disposable profiles with network access disabled.
