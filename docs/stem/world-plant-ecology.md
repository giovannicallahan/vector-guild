# Plant Ecology · U05-P05

This planet uses 24 short illustrated investigations and 96 narration cues. Maps, identities, rates and landscape histories are fictional. Counts and index values illustrate inference. They do not describe an actual landscape or forecast.

## The two transects

In C02-CAP, A and B change both shade and moisture. C completes two matched contrasts. A and C share moisture 7 but differ in shade. B and C share shade 5 but differ in moisture. Matching one recorded condition still leaves unmeasured factors unresolved. In C05 the same distinction prevents players from treating an occupied range as a complete estimate of tolerance.

## Evidence and scope

| Country | Models and verification sources |
| --- | --- |
| Habitat maps | The microclimate record matches time and height. Ground cover is the union of two vertical footprints, including overlap once. The surface drawing only describes its marked positions. See [Jennings et al. on canopy cover and closure](https://cdnverify.bof.fire.ca.gov/media/hggjmlyo/joint-6-b-jennings-etal-99-test_adamfk.pdf#page=4), [Nevada Extension on monitoring](https://extension.unr.edu/book-chapter.aspx?PubID=2945) and [OpenStax on spatial scales](https://openstax.org/books/biology-2e/pages/44-1-the-scope-of-ecology). |
| Resource gradients | Light transmission compares lower with incident light. Stored water is a balance and does not establish accessibility. A mineral pool is a fictional subset of the total. See [plant nutrition](https://openstax.org/books/biology-2e/pages/31-1-nutritional-requirements-of-plants), [water transport](https://openstax.org/books/biology-2e/pages/30-5-transport-of-water-and-solutes-in-plants) and [community ecology](https://openstax.org/books/biology-2e/pages/45-6-community-ecology). |
| Community assembly | Arrival and later retention are separate stages. Positive association alone cannot prove facilitation. Competition is consistent with a cost to each participant relative to a valid reference. See [Verdú et al. on context-dependent facilitation](https://www.valencia.edu/patricio/docs/FE_Verdu_Villar_Garcia_Fayos_2004.pdf#page=1) and [OpenStax on competition](https://openstax.org/books/biology-2e/pages/45-6-community-ecology). |
| Change over time | Extent counts affected map area. Severity here means the fraction of original marks lost locally. Returning to one total can conceal a changed mixture. The chronosequence assumes comparable site histories. See [Buma et al. on succession and direct observation](https://scholarworks.alaska.edu/bitstream/11122/8176/1/AfoundationofEcologywithCoverBuma2017.pdf#page=2). |
| Biogeography | A min–max rectangle can include unseen climate combinations. Apparent absence also depends on dispersal, history and detection. Buffering suggests a candidate refuge. Disagreement between two unweighted scenarios gives no probability. See [biogeography](https://openstax.org/books/biology-2e/pages/44-2-biogeography), [niche breadth and range scale](https://www.onlinelibrary.wiley.com/doi/10.1111/ecog.03495) and [USGS on refugia](https://pubs.usgs.gov/publication/70267192). |
| Evidence synthesis | Distinct hills and points are different units. Pooled and equal-hill means answer different questions. Occupied-plot frequency and occupied area have different denominators. Missing observations stay unknown. See [Hurlbert on pseudoreplication](https://biomedical-sciences.ed.ac.uk/sites/default/files/2024-08/Hurlbert%20article%201984.pdf#page=1) and [US Forest Service on vegetation composition](https://www.fs.usda.gov/research/publications/gtr/gtr_wo89/gtr_wo89_04.pdf#page=48). |

## Checks

Run `node --test qa/stem/world-plant-ecology.test.js` from the source root. The tests rebuild cover sets cell by cell, compare the two transect contrasts, verify both reserve estimands, preserve missing records and derive all choices and numerical answers from 48,000 challenge scenes. They cover all 157 control configurations, seeking and motion reduction, and 24 synthetic journal replays through assisted retries and practice. The opening 100 cases per stage have distinct scenes. After the first case, subsequent examples cycle after 999. A separate sweep of all 1,000 rounds per stage found no identical consecutive full response sets.

Network-blocked headless Chrome and Playwright WebKit at 320 × 180 CSS pixels each checked 301 frames, including all control settings and six intro instants per lesson. No measured text labels overlapped one another or crossed the frame. These are browser diagram checks only. The shared player manages audio, the institute and platform integration.
