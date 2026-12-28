# Frequency Tables · observatory production record

## Art direction

The moving telescope introduces a concrete question. A request counts once, however far the instrument moves. The viewer then sees a request log, groups the ten records by telescope, builds a table and predicts a bar height. The same record IDs appear in the exercise. Both the solution and the answer totals stay out of the movie.

The original direction came from the supplied *Mira Visual and Voice Restoration* brief. The scene requested a telescope aligning in a mountain observatory. The useful references were the scale of the fork, its cool edge lighting, warm pools of light on the floor, the dark dome and the pace of the mechanical movement. This record paraphrases the visual direction. The Downloads copy of the brief was no longer present when this record was written.

## Source

| Item | Record |
| --- | --- |
| Tool | Google Flow, project “Dec 27 - 20:29”, item “Telescope aligning in mountain o…” |
| Scope | A single scene description sent for one test. The project, code, player data and voice files remained local. The displayed model name could not be confirmed. |
| Credits | 1,050 shown before generation and 12 quoted for this output. The closing balance was not checked. No purchase or subscription. |
| Original | User-saved `videoplayback.mp4`, SHA-256 `eec38dc2d3547f0c56fd6e37ffef0545ce306a0f2d77f8fdde4b11ab340aea66` |
| Local video only | 96 H.264 frames at 1280 × 720, 24 fps. SHA-256 `567e37368e959dd1c091b07b430242532588ef2d7d295300bf421e116e8feeae` |
| Final Frequency Tables | 384 frames, 16 seconds. SHA-256 `b3b3c2becda4c0a4855838013b1a0dfcfec24a76738d2cbac2af1ddd585bcec3` |
| Narration master | SHA-256 `5c53a172103e524207ef778d6e309fb4f21b117e11b7da877759331d1b21b9e5` |

The downloaded MP4 contained an audio track. A video-only stream copy excluded it entirely. The finished film contains exactly one local Mira track. The app separately mixes [six credited field recordings](field-recordings.md), so a direct MP4 comparison isolates the voices. The [recorded route](http://127.0.0.1:45356/Arrival.mp4) demonstrates the in-game mix. The inspection dialog is quiet. There is no added music.

## Implementation

The shot plays for four seconds. The last frame then holds behind an animated, data-driven overlay. The renderer reads labels and records from the playable Frequency Tables configuration. It verifies that every card has a unique group and slot. The verified order is A B A C B A B A C A. The lesson clock has four equal segments with matching captions, transcript and accessible frames.

Inspection of the first cut showed the new headings touching the bins and moving cards obscuring row labels. The revised header settles before the bins appear. The stacks separate vertically before the cards fan out across each row. Labels and count cells appear once the cards have cleared them. The final cut kept identical AAC packets. See the [transition frames](../../../observatory-shot/grade2/transitions.jpg) and [render record](../../../observatory-shot/grade2/production.json).

The [interactive telescope](telescope-model.md) uses real geometry with distinct rotation axes. The shot guided its lighting and composition. Inspecting and pointing the instrument never changes a request, score or saved record. The model has its own rendering and input lifecycle. The scene is an illustration, unsuitable for extracting scientific measurements.

## Repeat locally

In the development checkout use an unused destination. Set `FFMPEG` to a local executable. The script needs Python with Pillow and NumPy, Node, and a local Avenir Next font or compatible `TITLE_FONT`.

```sh
python3 -B tools/stem/observatory-film.py ../observatory-shot/observatory-silent.mp4 ../voice-restore/guard/tracks/frequency.wav ../observatory-shot/review-render
```

Compare the result to the recorded inputs. Check transitions, caption positions, request identities, the unanswered table and the prediction frame. Verify the decoded audio against the master before adding any new digest to the private ledger. Regenerate the verification map and offline manifest together. A different FFmpeg or font version may produce a different byte stream.

Keep the generation and export private. Confirm rights and any attribution requirements for the generated scene and voice sources before distribution. No additional generation is required to replay or inspect the model offline.
