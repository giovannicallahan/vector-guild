# Statistics charts and tables

## What changed

At 320 CSS pixels, the earlier 442-unit SVG reduced an axis label to about 8 screen pixels. Data coordinates now scale with the chart width. Labels keep their text size, including when the reader increases it. All 18 research station names remain on separate rows. Model names such as Beta(2, 8) remain on their intervals.

Bars share a visible zero at the correct position. Negative bars point left, carry a minus sign and use diagonal stripes. The bar length always reflects the signed value on the chart's scale. Reference and fitted lines are dashed. Interval end caps show the two limits. A paired series can be selected as a unit, and both values are announced together. A box with equal quartiles shows a median line at their shared value. Zero-count bins remain selectable without drawing a positive area. The final bin includes its right endpoint.

A chart exposes one data mark in the tab order. Arrow keys move through all marks, including overlapping observations. Home and End reach the first and last. Each mark has a name, a visible focus indicator and a live readout. The scale itself is focusable for keyboard scrolling at large text sizes. Tables retain row and column headers, the underlying values, and tabular figures. Subtle shading separates neighboring rows. Prose can wrap at word boundaries.

## Reproduce

Run these commands in the source root with the installed compatible Playwright module paths. Both checks start a new loopback preview and a separate headless profile with synthetic saves. They reject external requests.

```sh
PLAYWRIGHT_PATH=/path/to/playwright node qa/stem/chart-visual.cjs
PLAYWRIGHT_PATH=/path/to/playwright-core STEM_ENGINE=webkit node qa/stem/chart-visual.cjs
PLAYWRIGHT_PATH=/path/to/playwright node qa/stem/table-width.cjs
PLAYWRIGHT_PATH=/path/to/playwright-core STEM_ENGINE=webkit node qa/stem/table-width.cjs
```

The chart sweep checks every lab selection with a plot in the standard case. It renders each plot at actual lab width and checks the browser's text bounds, scaled font size, mark labels, keyboard target and bar origins. The separate route exercise checks live selection by keyboard, taps on empty and final bins, and 18 station labels. It captured 13 real routes at 320, 390 and 1360 CSS pixels in each browser.

| Measured in both engines | Results per engine |
|---|---|
| Graphical settings per width | 336 SVGs, 246 bar charts, 25 trees |
| Smallest axis text at 320 and 390 | 14.08 px |
| Smallest desktop axis text | 14.96 px |
| Hidden or overlapping labels at standard sizes | 0 |
| Charts requiring horizontal scroll at standard sizes | 0 |
| At 320 with 200% text | 28.16 px axis text. 238 of 336 SVGs require local horizontal scrolling. |
| Full route captures | 39 per browser |

Local chart evidence is in `../evidence/chart-visual-chromium-SEIEG0/` and `../evidence/chart-visual-webkit-u98vso/`. The files `scatter-320.png`, `paired-320.png`, `coverage-320.png`, `capital15-320.png`, `shape-390.png`, `visualization-390.png`, `quartiles-1360.png` and `sensitivity-1360.png` show the affected states. Each directory contains a machine-readable `report.json`.

These checks used installed Chrome and Playwright WebKit on macOS. iOS Safari, hardware touch targets, and actual spoken output from a screen reader still need device review.
