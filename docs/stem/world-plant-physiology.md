# Plant Physiology · U05-P02

Eighteen cities and six capitals use invented drawings and records. Follow the water, carbon or sugar crossing one boundary at a time. The module supplies four short cues per activity plus seeking and still frames. The player supplies audio, the shared journal and separate institute work.

## A comparison to try

In C05-T02 pin Record A with the root-zone layer shown. Change to B. Both have a moisture index of 8. Oxygen differs, at 7 for A and 2 for B. Uptake also differs, at 6 and 2. C provides a drier comparison. A and B show why exact moisture alone cannot predict every fictional observation. The pattern is compatible with impaired root function at low oxygen. It cannot isolate a unique cause. The next two studies compare similar droop with different underground evidence. [UC Integrated Pest Management on aeration deficit](https://ipm.ucanr.edu/home-and-landscape/aeration-deficit/) explains why a wet substrate can still coincide with inadequate uptake.

## Models and references

| Country | Interpretation |
| --- | --- |
| Plant resources | Stored water changes fresh mass. Organic carbon is supplied mainly by atmospheric carbon dioxide for the green tree in this model. The example’s 45% dry carbon fraction is illustrative. Minerals have distinct roles. See [OpenStax on plant nutrients](https://openstax.org/books/biology-2e/pages/31-1-nutritional-requirements-of-plants) and [leaf structure](https://openstax.org/books/biology-2e/pages/30-4-leaves). |
| Water transport | Passive tendencies follow decreasing total water potential. Signed pressure relative to air and tension magnitude differ. The model vapor loss index multiplies a difference by an opening factor at fixed temperature. An interrupted drawing illustrates the assumption of a connected column. See [water and solute transport](https://openstax.org/books/biology-2e/pages/30-5-transport-of-water-and-solutes-in-plants). |
| Carbon economy | Light supplies energy. The organic unit groups six carbons for counting only. Net includes respiratory loss exactly once. The simplified ledger omits photorespiration, special nighttime carbon pathways and variable rates within an interval. See [photosynthesis](https://openstax.org/books/biology-2e/pages/8-1-overview-of-photosynthesis), [carbon fixation](https://openstax.org/books/biology-2e/pages/8-3-using-light-energy-to-make-organic-molecules) and [cellular energy](https://openstax.org/books/biology-2e/pages/7-1-energy-in-living-systems). |
| Distribution | A source exports more than it imports. A sink imports more than it exports. Storage organs may switch roles. Opposite transport arrows occupy separate phloem paths. The two-sink example explicitly fixes the supply before relaxing that constraint. See [source and sink transport](https://openstax.org/books/biology-2e/pages/30-5-transport-of-water-and-solutes-in-plants). |
| Environmental response | The pore diagram illustrates coupling between inward carbon dioxide and outward water vapor in these records. The displayed factors and root-zone indices have no cultivation or diagnostic meaning. See [guard cells](https://openstax.org/books/biology-2e/pages/30-4-leaves) and [roots](https://openstax.org/books/biology-2e/pages/30-3-roots). |
| Interacting constraints | The hard ceiling uses the lesser of two output capacities. A second illustration uses 12L/(L+K), so output reaches 6 at L = K. A recorded lag subtracts onset times after correcting clock alignment. These are explanatory examples, with no fitted species or real lag values. See [Michigan State on light-response curves](https://www.canr.msu.edu/hrt/uploads/535/78626/2013-HRT-401-photosynthesis.pdf#page=22) and [New Phytologist on delayed response](https://onlinelibrary.wiley.com/doi/full/10.1111/nph.70218). |

## Verification

Run `node --test qa/stem/world-plant-physiology.test.js`. The checks cover all 150 experiment settings, the equal-moisture comparison, deterministic motion and stills, 96 distinct cues, 48,000 independently interpreted challenge scenes, assisted retries, later practice and reload of 24 synthetic journals. Cases 0 through 99 have distinct scenes across both stages. A separate comparison rejects an immediate repeat of the complete response set in the opening 12 attempts. The modular generator cycles subsequent cases after 999.

Headless Chrome and Playwright WebKit each checked 294 rendered frames at 320 × 180 CSS pixels, including the full setting grid and six intro instants per study. All measured label rectangles fit without mutual overlap. Neither engine check establishes native Safari or device performance.
