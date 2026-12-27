/* Genesis host: where accepted art stands on Pelara (pelara-r01, seed 847291), in planet-centred metres.
   Packed-case poses are Codex's fitted proposals from cx-work/flight-art/mount-review/first-sightlines/stages.json:
   the case rests on the terrain under its sole, its terminal faces local +Z ("back"). */
(function (root) {
'use strict';
root.GenesisHost = root.GenesisHost || {};
root.GenesisHost.Sites = {
  packed: [
    { id: 'B', label: 'Basin case', origin: [24.91853001, 127.36434285, 467.71911051], right: [-0.48490737, -0.83372537, 0.26413416], up: [0.21067653, 0.18176777, 0.96050813], back: [-0.84881108, 0.52140434, 0.08750584], radius: 0.9 },
    { id: 'R', label: 'Ridge case', origin: [95.98269543, 139.89465525, 480.42712592], right: [-0.53943622, 0.82264634, -0.17961502], up: [0.0434184, 0.24020441, 0.96975084], back: [0.8409063, 0.51532013, -0.16529294], radius: 0.9 }
  ]
};
if (typeof module !== 'undefined' && module.exports) module.exports = root.GenesisHost.Sites;
})(typeof globalThis !== 'undefined' ? globalThis : this);
