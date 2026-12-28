# STEM routes and compatibility

This local adapter classifies the shipped 5.2 catalog at `c9dcb2a`. It exposes 11 subject universes while keeping original identifiers. It does not rewrite saves, repurpose old IDs for new concepts or award any XP. New Genesis lessons and their mastery records are separate.

## Inventory

The shipped registry contains 19 long packs and 131 shorter campaigns across 150 unique planets. The 120 expansion campaigns sit alongside 11 earlier short campaigns. Each short campaign has six lessons with a Learn, Apply and Challenge stage. Each long-pack concept has a learn mission and three practice draws.

| Subject | ID | Active legacy planets | Learn topics |
| --- | --- | ---: | ---: |
| Chemistry | chemistry | 2 | 12 |
| Biology | biology | 3 | 18 |
| Botany | botany | 2 | 12 |
| Programming | programming | 16 | 96 |
| Mathematics | mathematics | 34 | 742 |
| Physics | physics | 19 | 216 |
| Astronomy | astronomy | 12 | 72 |
| Engineering | engineering | 28 | 168 |
| Earth Science | earth-science | 13 | 78 |
| Data Science | data-science | 8 | 82 |
| AI | ai | 1 | 6 |
| **Total** | | **138** | **1,502** |

The active projection includes all 788 long-pack concepts and 714 short lessons. Counting practice and follow-up stages gives 5,294 active mission IDs out of the original 5,510. These are legacy activities, many quantitative. Their routes are verified. The catalog count makes no claim that they meet the new conceptual mastery standard.

## Classification choices

The ID-by-ID subject assignments live in `game/stem/routes.js` under `groups`. The adapter always starts from an explicit allowlist. The following twelve shorter campaigns remain archived under their existing identifiers.

| IDs | Content kept in history |
| --- | --- |
| `kitchen`, `market`, `pantry` | Preparing meals, pricing and household stock |
| `garden`, `home`, `tailor` | Home, clothing and yard calculations |
| `clocks`, `schedule`, `metro` | Personal scheduling, commuting and fares |
| `arena`, `parks`, `kennel` | Sports scores, outing logistics and pet-themed puzzles |

The boundary is an editorial choice and can be changed without migrating saves. Scale models teach linear, area and volume scaling. Cycling includes chain ratios and rollout. Sailing teaches relative speed. These routes stay in Mathematics, Engineering and Physics respectively. The old kitchen film `bakery` points to `kitchen/v13` and stays off the active shelf. The other 31 original films point to active concepts. All 32 remain on disk.

Of 46 legacy trails, 36 have all three steps active. Mixed trails stay out of recommendations and star-trail search. They are `festival`, `forest`, `track`, `transit`, `compass`, `excursion`, `harvest`, `quilt`, `gallery` and `puppy`. Keeping the original three-step definitions preserves the meaning of earned stars. An old link to a valid learning step inside one of those trails reopens the same mission without that retired trail context.

## Integration

Load `stem/routes.js` before `stem/entry.js` on original home, voyage and realm pages. Apply the guard before settling a reward or loading a retired activity. A URL like `voyage.html?realm=kitchen&mission=v1` returns to `learn.html#history`. The first-person page at `genesis/index.html` has its own early return to that history screen. The old `expedition.js` module on math pack pages also owns existing chapter badges and outpost styling. Leave those records intact.

The adapter is exposed as `window.STEMRoutes` in a browser and via CommonJS in Node.

- `subjects` and `planets(subject?)` give the curated universe list and active planets. Each planet has a stable `realm`, its `subject`, `name`, `kind`, `href` and `lessons`.
- `search(query, subject?)` searches the active concept index by subject, name, topic, display title and local mission code. It groups practice and follow-ups with the corresponding learn lesson. The default subject filter is all active subjects.
- `active(realm, mission?)`, `retired(realm)` and `href(realm, mission?)` check recommendations and build local links. New, missing or out-of-range IDs cannot produce active links. The original `realm.html` handles public learn links such as `q01`. A public practice link opens its parent lesson. The exact interrupted practice is resumed through `resume=1`.
- `resume(v2)` considers the saved marker first, then reachable unfinished work on an active planet. It returns null when there is no valid candidate. A stale reference alone never creates mastery. Only the original lesson page can advance its own campaign.
- `review(v2, now?)` derives due and erroneous long-pack topics and replayable solved activities. For a short lesson it uses the highest already-solved stage once. It ignores orphaned completions and duplicate IDs. The result includes `solved`, `due`, `misses` and `href`.
- `trails(rows)` admits complete active routes only. `guard(location)` returns a local redirect target or null. Neither mutates its input.

The legacy shell, if explicitly selected, still has `shell/home.js` for recommendations, `shell/finder.js` and `atlas-guide.js` for search, `daily.js` for mixed daily pools, `sky-book.js` for earned stars and `shell/shell.js` for the old expedition link. The default STEM surface uses the separate adapter. Avoid republishing the old mixed daily pool as a STEM review list without its active-realm filter.

## Checks and rollback

Run `node qa/stem/routes.test.js` from the source root. It reads each real pack in its shipped order and checks all 3,152 long mission IDs against prerequisites and the original link dispatcher. A disposable Node VM with a minimal DOM mounts every one of the 2,142 active short stages through `voyage.js`. The fixtures cover missing and stale records, practice, partial progress, retired-only and combined history, invalid destinations and two independent reloads of the same serialized data. They compare save bytes after deriving navigation. No personal storage is touched.

If the source data changes, run `node qa/stem/routes.test.js --print-catalog` and inspect its output before replacing the generated metadata block. The inventory check fails if a planet is duplicated, orphaned or unexpectedly activated. No offline build needs a second catalog fetch.

The adjacent finder, review-home, daily-voyage, voyages, voyages-science, voyages-applied, trail-scenes and observatory Node suites passed on this branch. Their counts cover the full legacy catalog because the original modules and inactive records still exist. To review the original shell, use the lead's `?classic=1` switch on the local home URL. No save conversion is needed.
