/* Genesis core: the public surface. Browser: load math, world, motion, landing, patches (and moon, flight for the game page), then this file, and use
   the global GenesisCore. Node: require('game/genesis/core'). */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const api = node ? Object.assign({}, require('./math.js'), require('./world.js'), require('./motion.js'), require('./landing.js'), require('./moon.js'), require('./flight.js'), require('./patches.js')) : root.GenesisCore;
  for (const k of ['createWorld', 'createState', 'step', 'serialize', 'restore', 'latLon', 'fromLatLon', 'landingCheck', 'generatePatch', 'createStreamer'])
    if (typeof (api || {})[k] !== 'function') throw new Error('Genesis core is incomplete: ' + k + ' (check script order)');
  api.CONTRACT = 'v0.3';
  if (node) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
