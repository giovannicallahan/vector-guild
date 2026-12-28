# Search and Planning · U07-P01

A summit courier must carry a lens under an energy constraint. The same terrain becomes a test of frontier policies and heuristic estimates. Later studies schedule two observations, compare opponent models and revise a telescope schedule after an unreliable forecast. The six countries include 18 cities and six integrated capitals with 96 timed narration cues.

## Selection model

The directed map has five states. From S the upper branch reaches G through A. The other branch goes through B and C. The upper path has fewer edges. With all costs one it costs two. On steep terrain it costs eight and the lower path costs four. Only positive edge costs occur. The route studies begin without the nominal delivery budget, so both complete paths are available.

Each search records frontier order, paid cost, non-goal expansions, peak frontier size and the accepted route. A is generated before B. The goal is tested when selected. Breadth first uses insertion order, depth first reverses it, uniform cost uses paid cost, greedy uses the remaining estimate and A-star uses their sum. Equal numerical priorities keep insertion order. Frontier entries pending for one state are unique. Uniform cost and A-star accept a cheaper replacement, allowing reopening. The other policies suppress repeated discoveries. All three unaided policies have peak size two on this particular small map. Their waiting sequences and costs still differ.

## Teaching references

The primary reference is UC Berkeley’s CS 188 textbook.

- [State spaces and goals](https://inst.eecs.berkeley.edu/~cs188/textbook/search/state.html) motivates the delivery flag, directed moves and inclusive deadline. The recorded locations in the first study describe state snapshots. They are not action history.
- [Uninformed search](https://inst.eecs.berkeley.edu/~cs188/textbook/search/uninformed.html) and [informed search](https://inst.eecs.berkeley.edu/~cs188/textbook/search/informed.html) cover frontier policies, cheaper updates and admissibility. The exact comparison checks the minimum remaining cost over all available continuations at every node. An excessive estimate breaks the lower-bound guarantee even where the selected route happens to be optimal.
- [Constraint models](https://inst.eecs.berkeley.edu/~cs188/textbook/csp/csps.html), [backtracking](https://inst.eecs.berkeley.edu/~cs188/textbook/csp/solving.html) and [filtering](https://inst.eecs.berkeley.edu/~cs188/textbook/csp/filtering.html) motivate the scheduling examples. A directed domain revision retains candidates with at least one supporting neighbor. A local support check alone does not solve arbitrary larger networks.
- [Minimax](https://inst.eecs.berkeley.edu/~cs188/textbook/games/minimax.html) and [expectimax](https://inst.eecs.berkeley.edu/~cs188/textbook/games/expectimax.html) motivate a finite game with two openings and two observable replies per opening. A counterfactual compares guarantees with expected scores by holding terminal utility fixed.
- [Conditional probability](https://inst.eecs.berkeley.edu/~cs188/textbook/bayes-nets/probability.html) and [decision networks](https://inst.eecs.berkeley.edu/~cs188/textbook/vpis/decision-networks.html) guide the synthetic weather archive. Each matching record has equal weight. Utility values and switching costs are stipulated. No forecast accuracy outside this model is claimed.

## Verification

Run `node --test qa/stem/world-search-planning.test.js`. Five tests check 24 IDs, all 144 control settings, 96 cues, independent expansion traces, exact schedule and sensor fixtures, 48,000 generated challenges and full journal replay with assistance and practice. The indexed challenge generator cycles after 999 positive rounds.

The independent expansion comparison caught a displayed estimate that was ignored by the search. Every heuristic run now requires the current estimate vector. The test checks every offered pair of branch estimates. An overlapping duplicate game-root label was removed, and blocked slots now have a separate cross marker. A 320 CSS-pixel sweep measured 936 frames in each of Chrome and Playwright WebKit without clipping or overlapping text. The illustrations use no SVG patterns or group opacity. These local geometry checks do not establish Android compositor behavior or narration timing.
