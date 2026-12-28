# Chemistry · Solutions · Where did the color go?

**Concept** `chemistry.solutions.dilution` asks a learner to distinguish total dye from dye per volume. A correct explanation connects a change in color to specific evidence about both quantities.

## Physical model and independent answers

One dye symbol stands for a fixed amount of dissolved dye. Each symbol represents many molecules. Concentration in the game is the amount of dye in a representative 100 mL of solution. The unit is **dye units per 100 mL**, distinct from molarity, which uses moles per liter. The model counts the entire solution volume. [OpenStax Chemistry 2e §3.3](https://openstax.org/books/chemistry-2e/pages/3-3-molarity) derives the conserved-solute dilution relationship.

For volume `V > 0` mL and amount `D ≥ 0`, the displayed concentration is `100D/V`. During a pure-water addition the drain stays closed. No dye enters or leaves. With equal starting and added volumes each of two equal portions receives half of the 12 dye units. After mixing, a representative half of the solution carries half the dye away with it. This follows from the uniform composition of a [homogeneous solution](https://openstax.org/books/chemistry-2e/pages/1-2-phases-and-classification-of-matter).

| Checkpoint | Volume (mL) | Dye in vessel | Dye outside vessel | Dye units per 100 mL |
| --- | ---: | ---: | ---: | ---: |
| Start | 100 | 12 | 0 | 12 |
| Add pure water and mix | 200 | 12 | 0 | 6 |
| Remove half of the mixture | 100 | 6 | 6 | 6 |

The first change reduces concentration while keeping total dye in the vessel constant. The second reduces the total dye in the vessel while keeping concentration constant. Check the mass balance across vessel and drain after each change. Applying the closed-drain dilution equation across the removal step would be an error.

In the fresh example, A contains 6 dye units in 100 mL. B contains 18 dye units in 300 mL. Imagine splitting B into three 100 mL portions. Each is equivalent to A. B contains three times as much dye altogether. Both have 6 dye units per 100 mL.

### Viewing conditions and limitations

- Compare the same dye with the same illumination and a fixed viewing depth through the liquid. A side-on view through parallel walls below both fill levels can do this. A top-down view through different water heights would change the optical path.
- [Beer–Lambert absorption](https://chem.libretexts.org/Bookshelves/Analytical_Chemistry/Instrumental_Analysis_%28LibreTexts%29/13%3A_Introduction_to_Ultraviolet_Visible_Absorption_Spectrometry/13.02%3A_Beer%27s_Law) relates absorbance to concentration and path length under suitable spectral and solution conditions. The color cue is qualitative. A halving of concentration does not imply a doubling of perceived brightness. Grade the evidence from counted units and measured volumes.
- Assume additive volumes, complete uniform mixing before withdrawal, constant dye chemistry, no leakage during filling, negligible evaporation, no scattering, no settling and no adsorption. A real mixture sampled before mixing can behave differently. Symbols represent bookkeeping amounts. Their trajectories have no molecular-scale meaning.

## Assessment and guided correction

The [National Research Council's classroom assessment chapter](https://www.nationalacademies.org/read/18409/chapter/6) supports linked tasks that elicit scientific reasoning through data, models and explanations. Here the first response is a prediction, the comparison provides evidence, and a new pair tests whether the learner can apply the distinction. The game's exact rank rule is a product choice. No claim of psychometric validation is made.

- **Prediction.** Ask “Did any dye leave?” about the water addition. Record yes, no or unsure before revealing measurements. Any prediction unlocks the same experiment and earns no score.
- **Explanation.** Compare the original and diluted samples to explain the lighter color. If the learner chooses loss, point to the closed drain and trace the same 12 symbols. Then distinguish the later opening of the drain. If the learner overlooks the volume, return to the fill marks.
- **Transfer.** Require both the larger total amount and the equal amount-to-volume ratio. An incomplete response, a comparison based only on color or the total alone is insufficient. Withhold the computed concentration until the learner has responded if it would give the reason away.
- **Attribution.** Store the selected answer, observations, case ID, and guidance in the notebook. Distinguish a guided correction from an independent application. A single multiple-choice response cannot prove the absence of guessing. The host must require distinct successes, an unaided unseen application, and idempotent rewards. Keep retries after feedback as practice on that case. Present an unused pair for another independent attempt. Do not wrap the bank and claim a repeated case is new.

## Interface and verification

`game/genesis/experiments/dilution.js` exposes `GenesisDilution` in a browser and exports the same API via CommonJS. It is pure and has no timers, resources or listeners to dispose. The host owns the visual, audio and storage lifetimes.

- `create()` starts an unpredicted run. Use `act(s, {type:'predict', value:'unsure'})` followed by `add`, `pin`, `remove` and `compare` as the action types. Out-of-order actions and duplicates return the same state. `reset` clears observations and retains the prediction.
- `observe(s)` returns a copy of the current measurement. The host gates display on the prediction. `measure(volume,dye)` returns a measurement or null for an invalid input, including zero volume.
- `restore(parsedValue)` recreates a reachable state. It drops unrecognized fields, reconstructs measurements and rejects a comparison without the exact diluted pin. A raw experiment alone cannot confer a rank.
- `grade(s, {caseId:'explain', observation:'spread'})` accepts the conserved-dye explanation. Other observations are `lost` and `same-volume`. `transfer(i)` returns a pair and ID for each integer from 0 to 59. Use `grade(s, {caseId:'transfer-0', more:'B', reason:'ratio'})` for the first pair. Choices for `more` are `A`, `B`, `same` and reasons are `ratio`, `total`, `color`. The verdict contains `ok`, `code`, `caseId` and `feedback`. It grants no rewards.

A disposable restoration example at the pin checkpoint follows.

```js
const D = require('./game/genesis/experiments/dilution.js')
const pin = [{type: 'predict', value: 'yes'}, {type: 'add'}, {type: 'pin'}].reduce(D.act, D.create())
const copy = D.restore(JSON.parse(JSON.stringify(pin)))
const restored = D.restore(JSON.parse(JSON.stringify(copy)))
const result = D.act(D.act(restored, {type: 'remove'}), {type: 'compare'})
console.log(result.pin, D.observe(result))
// 200 mL, 12 units, 6 per 100 mL alongside 100 mL, 6 units, 6 per 100 mL
```

Run `node qa/stem/dilution.test.js` from the checkout root. The independent test oracle uses literal expected measurements, a six-checkpoint transition table, all 16 reachable save variations, malformed data, a separate browser-global execution context, and cross-products over all 60 pairs and 540 complete transfer responses. It covers the model only. Verify actual presentation, input, playback and reward behavior separately in the integrated lesson.
