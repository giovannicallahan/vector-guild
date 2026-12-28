# Observatory field recordings

The six sounds come from public Freesound HQ previews retrieved on 2026-12-27, Arizona time. Each source page and license link was checked individually before download. The original previews are preserved outside the game. [The offline credits](../../game/stem/field/credits.js) include titles, recordists, source and license links, dates, edits, output paths and uses. The installed files are in `game/stem/field/`.

| Original on Freesound | Recordist | License | Use | File | Selected seconds | Decoded peak, dBFS |
|---|---|---|---|---|---:|---:|
| [openingdome.flac](https://freesound.org/people/ignotus/sounds/20329/) | ignotus | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Observatory dome opening | `open.m4a` | 0.37–2.35 | -3.9979 |
| [clunk.flac](https://freesound.org/people/ignotus/sounds/20327/) | ignotus | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Dome locking into position | `lock.m4a` | 0.105–1.84 | -4.0058 |
| [Motor, Small, Fast, Front, 04-01, LOOP.wav](https://freesound.org/people/InspectorJ/sounds/485355/) | InspectorJ | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Telescope tracking during movement | `motor.m4a` | 0.825–2.617 | -3.9941 |
| [Push button](https://freesound.org/people/xkeril/sounds/613919/) | xkeril | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Console button press | `switch.m4a` | 0.117–0.352 | -4.009 |
| [Card.wav](https://freesound.org/people/CaptainYulef/sounds/638697/) | CaptainYulef | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Pick up a request card | `card.m4a` | 0.032–0.869 | -3.9779 |
| [Sliding Placing Putting Down Playing Card Cards](https://freesound.org/people/j0rd4nkzf/sounds/547239/) | j0rd4nkzf | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Slide a group of cards | `slide.m4a` | 7.59–8.2 | -3.9802 |

InspectorJ recorded the small drive on a Celestron telescope and requests credit as InspectorJ (www.jshaw.co.uk) of Freesound.org. The two Yerkes recordings by ignotus capture different mechanical events. The opening uses the quieter movement before the loud high metallic tones. The second file isolates a single anchoring impact with its decay. Keep these effects local to the observatory and the desk.

## Audition and treatment

I listened through all six original previews and each edited AAC. The retained passages had no audible speech or music. The motor has a high rhythmic buzz, so its bandwidth and playback level are deliberately limited. The opening has a sustained mechanical hum. The lock rings briefly. The switch gives a short plastic tick. The two paper sounds are distinct enough for a pickup and a group slide.

| Downloaded HQ preview | Bandpass, Hz | Fade in / out, ms | Decoded RMS, dBFS |
|---|---:|---:|---:|
| [open](https://cdn.freesound.org/previews/20/20329_13366-hq.mp3) | 75–5100 | 115 / 225 | -18.01 |
| [lock](https://cdn.freesound.org/previews/20/20327_13366-hq.mp3) | 64–6500 | 10 / 275 | -21.5 |
| [motor](https://cdn.freesound.org/previews/485/485355_5121236-hq.mp3) | 100–3650 | 1 / 1 | -21.59 |
| [switch](https://cdn.freesound.org/previews/613/613919_13504080-hq.mp3) | 90–7800 | 4 / 42 | -31.71 |
| [card](https://cdn.freesound.org/previews/638/638697_13383190-hq.mp3) | 83–8750 | 8 / 65 | -27.15 |
| [slide](https://cdn.freesound.org/previews/547/547239_3254696-hq.mp3) | 84–9500 | 18 / 81 | -28.52 |

The local processing pass used a forward and reverse third-order Butterworth bandpass, cosine-shaped fades and individual gain adjustments. The motor joins adjacent portions of the source with a 180 ms equal-power crossfade inside the loop. Its 86,016 decoded samples at 48 kHz span exactly 84 AAC frames. Three consecutive decoded copies played without an audible click. The endpoint jump was 0.000104 on the unit amplitude scale. Fade the live gain on starts and stops.

Each short master is mono AAC in an M4A container. Post-encode sample peaks are within 0.023 dB of −4 dBFS. These are asset peaks. The game should play the effects quietly under narration and respect the effects slider. Keep one slide per group move and use the motor only for movement.

The original pages, preview files, selection code and exact SHA-256 digests remain in `../voice-restore/field-sources/` under `master.py` and `master.json`. The [independent audio check](../../qa/stem/voice-production-audit.py) verifies decoded levels for all six files. Keep the credits with the sounds in future builds. Field recordings remain separate from narration and music.
