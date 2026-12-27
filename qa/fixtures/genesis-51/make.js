/* Synthetic 5.1 save profiles, written by hand from docs/SAVE-V2.md. No real player data.
   node qa/fixtures/genesis-51/make.js rewrites the .json files; large() is built on demand because it is 5 MB. */
const fs = require('node:fs'), path = require('node:path');
const V1 = 'vector-guild-save-v1', V2 = 'vector-guild-save-v2';
const q = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => 'q' + String(from + i).padStart(2, '0'));
const slice = (solved, more) => Object.assign({ solved, xp: solved.length * 100, points: 1, tools: [], clean: solved.slice(0, 2), revealed: [], landmarks: [], contracts: [], reviews: {}, errors: {}, rolls: {} }, more);
const v2 = o => ({ [V2]: JSON.stringify(o) });

const la = slice(q(1, 12), { tools: ['vector'], contracts: ['c1'], reviews: { q01: { n: 2, last: 20805 }, q04: { n: 1, last: 20810 } }, errors: { q05: { n: 1, last: 20809, pit: { 0: 1 } } }, rolls: { q03: 2, q07: 1 }, assisted: ['q13'] });
const midProgress = { v: 2, seed: 314159, seeds: { la: 0 }, intro: true,
  realms: { la, found: slice(q(1, 9)), calc1: slice(q(1, 4), { skips: { 1: { last: 20811, miss: ['q06'], seen: false, n: 1 } } }) },
  meta: { v: 1, dust: 145, earned: 445, owned: { banneker: 2 }, equipped: 'banneker', ach: ['field-set'], pulls: 3, sinceRare: 3, sinceLegend: 3,
    paid: { la: { solved: q(1, 12), clean: ['q01', 'q02'], chapters: [0] }, found: { solved: q(1, 9), clean: [], chapters: [] } }, drills: 4, looks: { la: ['q05'] },
    daily: { day: 20811, streak: 4, best: 9, paid: [3, 7], seen: { 'la:q01': 20811, 'found:q02': 20810 }, rests: [20808] },
    played: [20806, 20807, 20809, 20810, 20811], run: { paid: 20810, runs: 6 }, finds: { got: ['vane', 'moss'], last: 21, n: 25 },
    resume: { realm: 'la', mission: 'q13' }, tryFirst: 'try', sectorScenes: { la: [0] }, backup: { last: 1797800000000, solvesSince: 0, at: 21 } } };
const v1Raw = JSON.stringify({ solved: ['q01', 'q02', 'q03'], xp: 300, points: 2, tools: ['vector'], clean: ['q01'], revealed: [], landmarks: [], contracts: [], reviews: { q01: 2 }, errors: {}, rolls: { q02: 1 }, seed: 31337 });

const PROFILES = {
  fresh: { about: 'First visit to the map: a seed, nothing solved.', storage: v2({ v: 2, seed: 847, intro: true, realms: {} }) },
  'mid-progress': { about: 'Three realms, a seed override, skip-ahead record, and every optional meta field.', storage: v2(midProgress) },
  'v1-only': { about: 'A 1.x save the player has not opened since. Only the game itself may migrate it.', storage: { [V1]: v1Raw } },
  'v1-migrated': { about: 'The 1.x entry kept beside the v2 save made from it.', storage: { [V1]: v1Raw, ...v2({ v: 2, seed: 31337, intro: false, realms: { la: slice(['q01', 'q02', 'q03'], { xp: 300, points: 2, tools: ['vector'], clean: ['q01'], reviews: { q01: { n: 2, last: 0 } }, rolls: { q02: 1 } }) } }) } },
  'unknown-pack': { about: 'A slice and ids from packs this build does not have. They must be kept as they are.', storage: v2({ v: 2, seed: 5, intro: true, realms: { zeta9: { solved: ['z1', 'z2'], tools: [], xp: 777, odd: { nested: [1, null, 'x'] } }, la: slice(['q01']) }, meta: { v: 1, dust: 5, earned: 5, owned: { futureperson: 1 }, equipped: 'futureperson', ach: ['future-badge'], pulls: 1, sinceRare: 1, sinceLegend: 1, paid: {}, drills: 0, looks: {}, laterField: { keep: true } } }) },
  'damaged-optional': { about: 'Readable save whose optional fields have wrong types. The store tidies them on read.', storage: v2({ v: 2, seed: 9, seeds: { la: -3, found: 'x' }, intro: 'yes', realms: { la: slice(['q01', 'q02'], { skips: 'broken', assisted: 7 }) }, meta: { v: 1, dust: -4, earned: 'many', owned: { banneker: 0 }, equipped: 'banneker', ach: 'none', daily: [1], resume: { realm: 'LA!', mission: 5 }, paid: { la: null }, looks: { la: 'q01' } } }) },
  unreadable: { about: 'A v2 entry cut off in the middle of a write.', storage: { [V2]: JSON.stringify(midProgress).slice(0, 700) } }
};
/* A v2 save of exactly `chars` characters, padded with slices of unknown packs, which the store never touches. */
function large(chars) {
  const o = { v: 2, seed: 12, intro: true, realms: { la } };
  for (let k = 0; JSON.stringify(o).length < chars - 60000; k++) o.realms['bulk' + k] = slice(q(1, 99), { rolls: Object.fromEntries(q(10, 999).map((id, i) => [id, i % 7])), xp: 0 });
  o.realms.pad = { solved: [], tools: [], pad: '' };
  o.realms.pad.pad = 'x'.repeat(chars - JSON.stringify(o).length);
  return { about: 'Near the storage limit.', storage: v2(o) };
}
if (require.main === module) for (const [name, p] of Object.entries(PROFILES)) fs.writeFileSync(path.join(__dirname, name + '.json'), JSON.stringify({ synthetic: true, ...p }, null, 2) + '\n');
module.exports = { PROFILES, large, V1, V2 };
