# Three field instruments

`game/genesis/experiments/field-instruments.js` draws the M16 orchard, M17 optical bench and M20 observatories in original local SVG. No imagery, font files, audio, external requests or timers are required by the renderer. The host supplies its font, captions, playback clock and separate controls. Call `FieldInstruments.draw(id,{time,mode,values,motion})` once per requested frame. Times are seconds from 0 through 16. With motion disabled, each four-second cue holds the same late frame. The experiment returns a still based on `FieldLessons[id].experiment(values).model`.

## What the pictures mean

- M16 uses the same trunk fork, L7 tag and attached twig across day 1 and day 32. A visual trace leads back to the trunk. The wrapped roots first appear with the day 32 photo. The cut and gap are only visible in the day 60 experiment record. The red lychee photograph has neither tag nor date. Its identity and first-fruit timing cannot be established from these pictures. The orchard follows the supplied art direction for branch geometry, foliage and lighting, drawn from code.
- M17 shows two narrow features, the blurred old image and a schematic exposure, development and pattern transfer. Violet stands for invisible EUV. The dark sensor in the opening film carries no numeric readings. Only the experiment shows relative signal levels and the folded mirror alternative. Air affects the last leg alone. Read the numbers and threshold for evidence, since beam brightness is qualitative and the layer diagram has no length scale.
- M20 follows equal star-survey uploads until a weather station joins West. Both progress bars then hold at equal positions for prediction. In the experiment, the solid segment is the survey and hatched segments are fellow senders. The two links have independent capacity and the model assumes equal sharing. Mbps figures are rates, not completed progress.

## Local review

Run `node qa/stem/field-instruments.cjs`. For offline contact sheets, set `PLAYWRIGHT_PATH` to the installed Playwright module and run the same command with `--browser`, once with `STEM_ENGINE=chromium` and once with `STEM_ENGINE=webkit`.

The tests passed 1,155 clock samples, including deterministic seeks and reduced motion, and 60 control combinations. Both installed Chrome and Playwright WebKit passed text bounds and text intersection checks for the 24 sampled frames at 800 and 288 CSS pixels wide. Grayscale review retained the tag and break, sensor state and survey hatching. These are component checks, separate from the full lesson UI and physical-device testing.

Local evidence is in `../evidence/field-instruments-chromium-jGkGQl` and `../evidence/field-instruments-webkit-waTtg6` relative to the source root. Each directory has the measurements in `checks.json`, 12 color contact sheets and six grayscale sheets.
