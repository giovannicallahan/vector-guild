# Atlas navigation review

## Reproduce

Run in the isolated source checkout. Each browser and viewport uses a new temporary synthetic profile and loopback origin. The test blocks external requests and service workers. It leaves the profile in the temporary directory and prints the new evidence folder. It never attaches to an installed player profile.

```sh
STEM_NAV_STAGES=1 PLAYWRIGHT_PATH=/path/to/playwright node qa/stem/atlas-nav.cjs
STEM_NAV_STAGES=1 STEM_ENGINE=webkit PLAYWRIGHT_PATH=/path/to/compatible/playwright-core node qa/stem/atlas-nav.cjs
```

Chrome and Playwright WebKit both passed with a headless desktop viewport of 1440 × 980 and a separate 360 × 780 touch emulation. Desktop means a desktop browser viewport. Neither emulation is a physical Android device, a packaged desktop application, an installed APK or Safari. No screen reader or native file chooser was exercised. Motion was reduced and playback muted for the test.

## Counts

| View | Expected and observed |
| --- | --- |
| Home | 11 worlds with existing lessons. A single fresh-player action opens Statistics. A returning player also has a Continue link to the current skill. The counts on these cards describe playable legacy planets and added experiments. |
| STEM guide | 15 learning universes, 86 distinct fields and 9 optional pathways. Statistics is playable and 85 fields are listed as planned. Each path resolves to known field IDs. |
| Global search | 1,608 distinct active links after loading every page. These include 1,502 original lessons, 105 Statistics cities and the dilution experiment. No archived Kitchen Math result. |
| Statistics | 15 country pages. Their city links match all 105 permanent city IDs and each country has a separate capital. This gives 120 assessed locations. |
| Original short films | 31 active titles. Opening the first card, returning to the grid and closing the dialog restores keyboard focus. |
| Statistics films | All 105 city entries appear in the shelf. Each country filter has the expected count. Capitals are separate assessments. |

The global list describes lessons. The atlas directory also finds countries, capitals and city buildings. A guide field is a planned curriculum grouping, so it can contain many existing planets.

## Behaviors tested

- Search by station, subject and MCMC, including capital matching, no-match feedback and live status. The directory also passed 135 lookups covering country IDs, city IDs and capital names. The 15 country directories, locked prerequisites, a diagnostic route without a film, guided playback controls, four described stills and independent film reopening all worked.
- A fresh visitor previewed a locked MCMC film, played and paused, opened four described transcript steps, and navigated forwards and backwards. Returning after a preview preserves the filter and restores keyboard focus even when the last film is outside the filtered set. A second film-only journey started with an incorrect lab submission. Returning preserved that feedback and its evidence. Temporary instrumentation detected no attempted native storage writes during either preview sequence.
- The QA route earns one star through guided and independent Cases answers. The first due time is one day after completion. A different lesson pins a population chart and changes the visible comparison. Two film round trips leave the saved journal unchanged and Continue returns to the pinned table.
- Two tabs share only the temporary test profile. A conflicting write is refused. The warning stays visible after navigation. Reload restores the current controls, original pin, earlier star and due time. The test advances only the page clock. A correct overdue review schedules the next one three days later with no extra star. Reload retains the review and pin.
- Structural checks cover heading count, viewport overflow, duplicate IDs, unlabeled visible controls, alt attributes, keyboard skip link and dialog focus. They do not certify accessibility.

The initial pass reproduced missing capital and acronym results, absent live search feedback, Observatory failing during independent prediction, a second film opening getting stuck after Back to the lab, keyboard focus falling off a filtered shelf and a stale-write warning vanishing on navigation. The rerun passed all four browser and viewport combinations after integration fixes. One intermediate WebKit run logged a non-finite value exception without a stack after the assertions passed. Added stack and route logging. A clean repeat did not reproduce it.

## Demonstration isolation

Set `STEM_NAV_STAGES=only` for just this check, or omit the variable for navigation alone. This test starts new player and demonstration hosts on separate loopback ports. Each has a different synthetic pinned chart in ordinary browser storage. The five demonstration routes open with 9, 25, 40, 85 and 119 sample stars respectively. The study starts at Master with the final capital still unearned.

Both browsers verified that the ordinary host gives 404 for all five tour paths. Adding the stage parameter to an ordinary lesson URL left prerequisites enforced. The demonstration pages use in-memory progress, omit the installer, hide player transfer controls and serve with caching disabled. Opening and changing a demo produced no writes to native storage. Reload returned each demonstration lab to prediction. The pinned histories in both normal browser origins remained byte-for-byte intact after reload. The five scenarios are absent from the normal service worker index. The study now asks for an anonymous report using the supplied data. Its demo banner explains that reloading resets the sample.

## Phone table regression

The original Android evidence showed the final letter of “Observed” on a separate line in the Charter Hall survey. To compare just the stylesheets, run the baseline command below. It reads the older CSS from the local commit into the isolated browser while leaving the checkout untouched. **The baseline is expected to fail.** The next two commands run the current build.

```sh
STEM_TABLE_BASELINE=ed9b299 PLAYWRIGHT_PATH=/path/to/playwright node qa/stem/table-width.cjs
PLAYWRIGHT_PATH=/path/to/playwright node qa/stem/table-width.cjs
STEM_ENGINE=webkit PLAYWRIGHT_PATH=/path/to/compatible/playwright-core node qa/stem/table-width.cjs
```

The test replays synthetic actions and checks the actual browser rectangles of words and numbers. It includes the reloaded Charter Hall investigation, the interpretation lab, their pins, project registration, the research rehearsal, the pending file picker and 238 expanded notebook tables at each width. It stops before loading any rubric or awarding final credit.

| Check | Observed outcome |
| --- | --- |
| Old CSS in Chrome | Broken words or values in 15 of 18 screen and width combinations. The survey split “Observed” at all three widths. |
| Current Chrome and WebKit | Each browser passed 753 table renderings and checked 9,276 number tokens including control labels. No detected token splits or page overflow at 320, 360 or 390 CSS pixels. |
| Survey and ANOVA | The survey, its pin and both five-column ANOVA views fit their reading regions at all three widths. Other wide tables keep their last column reachable through the focusable scrolling region. |
| Controls | The old native WebKit select was about 25 pixels tall. Current project selects and the full-width review file control passed the 44-pixel minimum in both engines. The tests check layout and leave the native file dialog closed. |

## Evidence

Each navigation run saves the full fresh home, the complete guide, viewport-only versions of both, the expanded Mathematics section and the film shelf. The full-page captures extend beyond the fixed star background. Use the viewport versions for the visible browser framing.

The final combined rerun after the control and study wording updates reported zero findings and zero page errors in both engines. All paths below are relative to the source root.

- Chrome navigation and guide captures are in `../evidence/atlas-nav-chromium-dK8uCu/`.
- WebKit navigation and guide captures are in `../evidence/atlas-nav-webkit-hM7XJH/`.
- The original stylesheet comparison is in `../evidence/table-width-chromium-1s5PbG/`.
- Current table screenshots are in `../evidence/table-width-chromium-XI9zb2/` and `../evidence/table-width-webkit-INYHXB/`. Compare `charter-360.png`, `interpretation-320.png`, `rehearsal-320.png`, `protocol-320.png` and `pending-320.png`.
