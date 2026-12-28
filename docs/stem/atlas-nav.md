# Atlas navigation review

## Reproduce

Run in the isolated source checkout. Each browser and viewport uses a new temporary synthetic profile and loopback origin. The test blocks external requests and service workers. It leaves the profile in the temporary directory and prints the new evidence folder. It never attaches to an installed player profile.

```sh
PLAYWRIGHT_PATH=/path/to/playwright node qa/stem/atlas-nav.cjs
STEM_ENGINE=webkit PLAYWRIGHT_PATH=/path/to/compatible/playwright-core node qa/stem/atlas-nav.cjs
```

Chrome and Playwright WebKit both passed with a headless desktop viewport of 1440 × 980 and a separate 360 × 780 touch emulation. Desktop means a desktop browser viewport. Neither emulation is a physical Android device, a packaged desktop application, an installed APK or Safari. No screen reader or native file chooser was exercised. Motion was reduced and playback muted for the test.

## Counts

| View | Expected and observed |
| --- | --- |
| Home | 11 worlds with existing lessons. Fresh Start opens Statistics. The counts on these cards describe playable legacy planets and added experiments. |
| STEM guide | 15 learning universes, 86 distinct fields and 9 optional pathways. Statistics is playable and 85 fields are listed as planned. Each path resolves to known field IDs. |
| Global search | 1,608 distinct active links after loading every page. These include 1,502 original lessons, 105 Statistics cities and the dilution experiment. No archived Kitchen Math result. |
| Statistics | 15 country pages. Their city links match all 105 permanent city IDs and each country has a separate capital. This gives 120 assessed locations. |
| Original short films | 31 active titles. Opening the first card, returning to the grid and closing the dialog restores keyboard focus. |
| Statistics films | 105 city entries have matching film data. Capitals are separate assessments. |

The global list describes lessons. The atlas directory also finds countries, capitals and city buildings. A guide field is a planned curriculum grouping, so it can contain many existing planets.

## Behaviors tested

- Search by station, subject and MCMC, including capital matching, no-match feedback and live status. The 15 country directories, locked prerequisites, a diagnostic route without a film, guided playback controls, four described stills and independent film reopening all worked.
- The QA route earns one star through guided and independent Cases answers. The first due time is one day after completion. A different lesson pins a population chart and changes the visible comparison. Two film round trips leave the saved journal unchanged and Continue returns to the pinned table.
- Two tabs share only the temporary test profile. A conflicting write is refused. The warning stays visible after navigation. Reload restores the current controls, original pin, earlier star and due time. The test advances only the page clock. A correct overdue review schedules the next one three days later with no extra star. Reload retains the review and pin.
- Structural checks cover heading count, viewport overflow, duplicate IDs, unlabeled visible controls, alt attributes, keyboard skip link and dialog focus. They do not certify accessibility.

The initial pass reproduced missing capital and acronym results, absent live search feedback, Observatory failing during independent prediction, a second film opening getting stuck after Back to the lab, and a stale-write warning vanishing on navigation. The rerun passed all four browser and viewport combinations after integration fixes.

## Evidence

Each run saves the full fresh home, the complete guide, viewport-only versions of both and the expanded Mathematics section. The full-page captures extend beyond the fixed star background. Use the viewport versions for the visible browser framing.

- Chrome images are in `../evidence/atlas-nav-chromium-sic0UW/` relative to the source root.
- WebKit images are in `../evidence/atlas-nav-webkit-fDfsJ7/` relative to the source root.
