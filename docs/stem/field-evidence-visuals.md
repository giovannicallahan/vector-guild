# Evidence films and apparatus

`FieldEvidence.draw(id,{time,mode,values,motion})` returns an original, local SVG at 800 by 450. It takes the playback clock from the lesson and reads real controls from `game/stem/field/evidence.js`. The host handles narration and captions. Reduced motion holds each shot 3.6 seconds into its cue. No external artwork or dynamic links are required.

## What changes

- **M11** uses one cutaway with a fixed erosion profile. A darker intrusion cuts the tilted beds. The upper part of the cross section moves 115 units right and 32.2 down, parallel to the slope of 0.28 along the fault. The same transform moves both the beds and the dark intrusion. The film briefly fades the band, zooms to the broken contact and offers out-of-order names for prediction. Restoring the slip in the lab reunites both layers and ribbon. The final view flattens the exposed beds. This reconstruction shows relative order, without ages or an estimate of the real slip distance.
- **M13** draws each specimen in its actual record position. The separate target legend stays fixed. The eight-object displays change position when striped distractors appear. All striped items receive the same cue before the field grows to 24. Shape, stripe pattern and hue are held constant within each object type. The diagram and untimed records use the same lesson model. The times are fictional group medians. Nothing measures the player's search speed.
- **M14** begins with the counterbalanced near blue and far amber comparison. The two views show the same desk and start mark. The buttons have identical geometry. Labels and a selection triangle remain visible in grayscale. Changing the distance in the lab moves both buttons by the same amount. The mean times come from the paired model, including the order setting. The values are fictional and the picture gives no calibrated length.

## Checks

Run `node qa/stem/field-evidence-visuals.cjs`. Add `--browser` with `PLAYWRIGHT_PATH` set to the installed package and `STEM_ENGINE=chromium` or `STEM_ENGINE=webkit` to capture offline review panels.

The deterministic checks passed at 1,155 clock positions and all 44 settings. They cover alignment with the fault, object count and position, target uniqueness, symbol spacing, independently derived response means, SVG references and gradient colors. Installed Chrome and Playwright WebKit passed all sampled text bounds and intersection checks at 288 and 800 CSS pixels. Grayscale inspection retained the matched edges, stripes and color labels. Component evidence is under `../evidence/field-evidence-chromium-1FeGM9` and `../evidence/field-evidence-webkit-XYLicr`. The full lesson player and physical devices require separate checks.
