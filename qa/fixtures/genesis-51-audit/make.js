/* Synthetic fixtures for the A5 save audit (qa/genesis-save-audit.test.js). No real player data.
   node qa/fixtures/genesis-51-audit/make.js rewrites the .json files; longStrings() is built on demand. */
const fs = require('node:fs'), path = require('node:path');
const Checkpoint = require('../../../game/genesis/host/checkpoint.js');
const V1 = 'vector-guild-save-v1', V2 = 'vector-guild-save-v2';
const slice = (solved, more) => Object.assign({ solved, xp: solved.length * 100, points: 1, tools: [], clean: [], revealed: [], landmarks: [], contracts: [], reviews: {}, errors: {}, rolls: {} }, more);
const v2 = o => ({ [V2]: JSON.stringify(o) });
const v1 = o => ({ [V1]: JSON.stringify(Object.assign({ solved: ['q01'], tools: [] }, o)) });
const base = (more, meta) => Object.assign({ v: 2, seed: 271828, intro: true, realms: { la: slice(['q01', 'q02']) } }, meta ? { meta: Object.assign({ v: 1, dust: 1, earned: 1, owned: {}, equipped: null, ach: [], pulls: 0, sinceRare: 0, sinceLegend: 0, paid: {}, drills: 0, looks: {} }, meta) } : {}, more);
const record = (t, more) => ({ v: 1, planetId: 'pelara', seed: 847291, generatorVersion: 'pelara-r01', n: [0, 0, 1], h: [0, 1, 0], mode: 'walk', safeSpawn: { n: [0, 0, 1], h: [0, 1, 0] }, ship: null, station: null, markers: [], mission: {}, scene: 'surface', t, ...more });

const PROFILES = {
  'all-fields': { about: 'Every documented field with a non-empty, non-zero value, plus code-only fields and the other 5.1 keys.', storage: {
    ...v2(base({ seeds: { la: 12345, found: 0 }, realms: {
      la: slice(['q01', 'q02'], { points: 3, tools: ['vector'], clean: ['q01'], revealed: ['q02'], landmarks: ['l1'], contracts: ['c1'], reviews: { q01: { n: 2, last: 20805 } }, errors: { q03: { n: 1, last: 20809, pit: { 0: 1 } } }, rolls: { q03: 2 }, assisted: ['q03'], expedition: { boss: 1 } }),
      found: slice(['q01'], { skips: { 0: { last: 20811, miss: ['q02'], seen: true, n: 2 } } }) } },
    { dust: 90, earned: 400, owned: { banneker: 3 }, equipped: 'banneker', ach: ['field-set'], pulls: 4, sinceRare: 2, sinceLegend: 4, paid: { la: { solved: ['q01'], clean: ['q01'], chapters: [0] } }, drills: 7, looks: { la: ['q03'] },
      daily: { day: 20811, streak: 4, best: 9, paid: [3], seen: { 'la:q01': 20811 }, rests: [20808], at: { day: 20813, n: 2, right: 1 } }, resume: { realm: 'found', mission: 'v3' }, played: [20809, 20811], run: { paid: 20810, runs: 6 }, runBest: { ms: 91000, n: 5 },
      finds: { got: ['vane'], last: 3, n: 4 }, tryFirst: 'learn', sectorScenes: { found: [0, 1] }, backup: { last: 1797800000000, solvesSince: 0, at: 3 } })),
    'mathcosmos-practice-la': JSON.stringify({ seed: 271828, rolls: { q02: 4 } }), 'mc-mira-intro': '1', 'mathcosmos-persist-asked': '1' } },
  'finds-legacy-clock-back': { about: 'finds without n, a played day in the future (clock set back), seed 0.', storage: v2(base({ seed: 0 }, { finds: { got: ['moss'], last: 5 }, played: [20806, 20900], daily: { day: 20900, streak: 2, best: 2, paid: [], seen: {} } })) },
  'damaged-records': { about: 'Readable save with damaged records inside optional fields.', storage: v2(base({ realms: { la: slice(['q01'], { skips: { 0: null, x: { last: 'no' } }, assisted: ['q02', 5] }) } }, { played: 'yes', run: [1], finds: { got: 'vane', last: -1, n: 'x' }, daily: { day: 'x', rests: 'no', at: { day: -1 } }, runBest: { ms: -5 }, sectorScenes: { la: 'all' }, tryFirst: 9, backup: [] })) },
  'v1-only-no-seed': { about: '1.x save with no seed and integer review counts; no v2 key.', storage: v1({ reviews: { q01: 2 } }) },
  'both-v1-v2-differ': { about: 'v1 and v2 present and disagreeing: v2 wins.', storage: { ...v1({ seed: 11, solved: ['q01', 'q02', 'q03', 'q04'] }), ...v2(base()) } },
  'realms-null': { about: 'v2 whose realms is null.', storage: v2({ v: 2, seed: 1, intro: true, realms: null }) },
  'realms-array': { about: 'v2 whose realms is an array, with a v1 entry to fall back on.', storage: { ...v2({ v: 2, seed: 1, realms: [] }), ...v1({ seed: 4 }) } },
  'slice-not-object': { about: 'v2 whose slice is a number.', storage: v2({ v: 2, seed: 1, realms: { la: 5 } }) },
  'empty-string-v2': { about: 'The v2 entry is the empty string; v1 present.', storage: { [V2]: '', ...v1({ seed: 3 }) } },
  'empty-string-both': { about: 'Both entries are the empty string.', storage: { [V2]: '', [V1]: '' } },
  'unreadable-twice': { about: 'A second unreadable entry while a copy of an older one already exists.', storage: { [V2]: '{"v":2,', [V2 + '-unreadable']: '{"older":' } },
  '52-expedition-alongside': { about: 'A 5.2 save: the expedition key beside v2, a top-level genesis field and an unknown meta field inside v2.', storage: {
    ...v2(base({ genesis: { later: 1 } }, { expeditionLater: { keep: true } })), 'genesis-expedition-v1:a': Checkpoint._seal(record(50), 3, 'old') } },
  'slot-damaged-older-valid': { about: 'Newest expedition slot cut off, older slot valid.', storage: {
    ...v2(base()), 'genesis-expedition-v1:a': Checkpoint._seal(record(50), 3, 'old'), 'genesis-expedition-v1:b': Checkpoint._seal(record(60), 4, 'old').slice(0, 80) } }
};
/* Very long strings in places the store keeps as they are. */
function longStrings(chars = 200000) {
  const s = 'é"\\\u2028𝛑'.repeat(Math.ceil(chars / 6));
  return { about: 'Very long strings.', storage: v2(base({ realms: { zeta9: { solved: [s], tools: [s], note: s } } }, { ach: [s], laterText: s })) };
}
if (require.main === module) for (const [name, p] of Object.entries(PROFILES)) fs.writeFileSync(path.join(__dirname, name + '.json'), JSON.stringify({ synthetic: true, ...p }, null, 2) + '\n');
module.exports = { PROFILES, longStrings, record, V1, V2 };
