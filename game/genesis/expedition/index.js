/* Genesis expedition: the public surface. Browser: load base, power, rescue, transit, water, habitat, season, evidence,
   cases, notebook, ranks, machine, then this file, and use the global GenesisExpedition. Node: require() this folder. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports, api = node ? { Base: require('./base.js'), Power: require('./power.js'), Rescue: require('./rescue.js'), Transit: require('./transit.js'), Water: require('./water.js'), Habitat: require('./habitat.js'),
    Season: require('./season.js'), Evidence: require('./evidence.js'), Cases: require('./cases.js'), Notebook: require('./notebook.js'), Ranks: require('./ranks.js'), Machine: require('./machine.js') } : root.GenesisExpedition || {};
  ['Base', 'Power', 'Rescue', 'Transit', 'Water', 'Habitat', 'Season', 'Evidence', 'Cases', 'Notebook', 'Ranks', 'Machine'].forEach(function (k) { if (!api[k]) throw new Error('Genesis expedition is incomplete: ' + k + ' (check script order)'); });
  api.VERSION = 1;
  if (node) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
