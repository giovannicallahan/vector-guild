# Evolution · U04-P03

A fictional archipelago of gliders supplies all characters, ages, counts and maps. One inherited marker per icon keeps the sampling story separate from individual appearance. The examples contain no real animal data. The shared player supplies the timed voice track, captions, journal and separate research project.

## Models and evidence

**Deep time.** Ma denotes millions of years before today. The timeline places larger ages farther left. The upright, undisturbed sedimentary sections omit reworking and treat matching letters as one depositional interval. Fossil age ranges include both endpoints. A strict order requires even the youngest possible member of the older range to exceed the oldest endpoint of the other. A shared endpoint permits a tie. See [USGS on superposition](https://pubs.usgs.gov/gip/fossils/laws.html) and [AMNH on dating fossils](https://www.amnh.org/exhibitions/permanent/human-origins/understanding-our-past/fossil-dating-methods).

**Population change.** A deliberately sorted census shows how a restricted view can miss variation. Temporary coverings can conceal a mark without changing the inherited copy. In the abstract one-parent record, offspring counts per parent and changes in inherited proportions refer to whole groups. A visible change in one individual cannot establish evolution, and an observed population shift alone cannot identify a cause. See [OpenStax on evolutionary evidence](https://openstax.org/books/biology-2e/pages/18-1-understanding-evolution) and [population genetics](https://openstax.org/books/biology-2e/pages/19-2-population-genetics).

**Chance islands.** Each of eight new symbols samples one of the preceding eight with replacement. The previous symbols are ordered with diamonds first for indexing. Each stored digit from 0 through 7 identifies a draw. The four independent draw tapes were selected after generation for contrasting histories, so their observed proportions should never be used as a frequency estimate. Replaying the same tape supplies the same observations offline. The founder examples instead take a subset of distinct individuals. The gene-flow comparison separates a visit from an inherited contribution. See [genetic drift, founder effects and gene flow](https://openstax.org/books/biology-2e/pages/19-2-population-genetics).

| Tape | Start | First | Second | Third | Fourth | Fifth |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 4 | 5 | 7 | 7 | 7 | 6 |
| B | 4 | 3 | 1 | 1 | 2 | 2 |
| C | 4 | 5 | 2 | 3 | 4 | 4 |
| D | 4 | 5 | 4 | 2 | 1 | 3 |

**Evolutionary trees.** In the rooted, balanced four-tip drawings, the two unordered sister pairs determine topology. Rotations move whole subtrees. Only the dated view maps horizontal position to time. A shared derived character identifies a branch under the stipulated one-gain, no-loss history. See [relationships on trees](https://openstax.org/books/biology-2e/pages/20-1-organizing-life-on-earth) and [shared characters and parsimony](https://openstax.org/books/biology-2e/pages/20-2-determining-evolutionary-relationships).

**Diversification.** A channel can reduce movement and cannot by itself establish reproductive isolation. The biological species concept is used only with the stated imaginary sexual populations and supplied long-term evidence. The convergence examples map a trait onto a separately established tree. A known absent root and excluded losses let students count minimum gains. Similar habitats alone leave causes unresolved. See [speciation](https://openstax.org/books/biology-2e/pages/18-2-formation-of-new-species), [secondary contact](https://openstax.org/books/biology-2e/pages/18-3-reconnection-and-speciation-rates) and [convergent evolution](https://openstax.org/books/biology-2e/pages/18-1-understanding-evolution).

**Comparative evidence.** An explicit sign model assumes independent, equiprobable rises or falls after excluding ties. For k independent signs, the probability all rise is 1/2ᵏ and the probability of a match in either direction is 2/2ᵏ. This is a separate model from the eight-copy replays. The pooled association example holds the two within-island fractions fixed at ¾ and ¼. The ancestry puzzle evaluates both states of the internal pair node for each proposed root and counts changed edges. Tied scores leave ancestry unresolved. The last case tests a sister relationship and an independent minimum-age bound from a secure descendant fossil. Equality is allowed at whole-Ma resolution. See [natural selection](https://openstax.org/books/biology-2e/pages/19-3-adaptive-evolution), [statistical association](https://openstax.org/books/introductory-statistics-2e/pages/12-3-the-regression-equation) and [competing histories](https://openstax.org/books/biology-2e/pages/20-2-determining-evolutionary-relationships).

## Verification

Run `node --test qa/stem/world-evolution.test.js`. The six tests exercise 24 identities, 96 timed lines, 48 worked cases, 210 workshop states, animation and reduced-motion frames, 66 indices per question family and synthetic journal restoration. The 192-index cycle bounds generated fictional dates and repeats deterministically. Adjacent cases, including the wraparound, are checked for repeated complete semantic answer sets. The checks do not establish audio quality or device layout.
