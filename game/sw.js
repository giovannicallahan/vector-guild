/* MathCosmos service worker (docs/INSTALL.md). Only the website registers it (install.js); the Android app never does.
   It adds an offline copy and keeps a weak connection from freezing the game:
   - NETWORK FIRST, REVALIDATED. Every request goes to the server with cache:'no-cache', so the browser's own HTTP
     cache (10 minutes on GitHub Pages) never hands back a file of an older release next to newer ones. Whatever the
     server answers in time is passed on untouched (a new release, a 404).
   - 3 SECOND LIMIT. When the network has not answered within 3 s, or fails, the answer comes from this release's
     offline copy if it has the file; otherwise the network is waited for, and a failure is passed on.
   - ONE PAGE, ONE SOURCE. A page that took one answer from the offline copy gets the rest of its files from it too,
     at once: no 3 s wait for each of the 70-80 scripts of a realm page, and no mix of two releases within the page.
   - Bundled intro and songs support offline ranges. Lesson narration stays browser-managed.
   - One cache is one release: it is filled during install only, never while the game runs, and it counts only once
     every file is in it (the DONE entry, with the release's file hashes, is written last). If one file fails, the
     install fails, the cache that was being filled is dropped, and the previous worker and its complete cache stay
     until a later visit succeeds.
   - Install downloads 8 files at a time and tries a failed file once more. A file whose hash (HASHES, from
     build-sw.js) is the same as in the previous complete release is copied from that cache instead of downloaded,
     so an update downloads only what changed.
   - Older caches are deleted on activate, and only when this release's cache is complete.
   - No skipWaiting: a page that is open keeps the worker, and the offline copy, of the release it was loaded with.
   The save lives in localStorage and is never touched here.
   The block between the two marker lines is written by `node tools/build-sw.js`; qa/install.test.js fails when it is stale. */
/* precache:start */
var VERSION='01ea7e7ed029';
var FILES=["app.js","atlas-view.js","board.js","boot-guard.js","bridge.js","chapters.js","collection/achievements.js","collection/collection.css","collection/core.js","collection/figures.js","collection/ui.js","concept-lab.js","contracts.js","copy-save.html","courier.css","courier.js","curriculum.js","daily.css","daily.js","deep-space.js","discovery/lab.css","discovery/lab.js","discovery/math.js","discovery/mission.js","discovery/paths.js","discovery/science.js","docking.css","docking.js","engage.css","expedition.css","expedition.js","experiment-high.js","experiment-low.js","extra-quests.js","feel.css","feel.js","finds.js","flight-deck.js","fonts.css","fonts/OFL-InstrumentSans.txt","fonts/OFL-STIXTwo.txt","fonts/OFL-SpaceGrotesk.txt","fonts/instrument-sans-var.woff2","fonts/space-grotesk-var.woff2","fonts/vg-math.woff2","galaxies.js","gameplay.js","gen-a.js","gen-b.js","gen-c.js","gen-core.js","gen-d.js","glossary.js","graph-lab.js","hacks-ui.js","hacks.css","hacks.js","hacks/advanced.js","hacks/found.js","hacks/frontiers.js","handson.css","handson.js","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/logo.svg","index.html","install.js","lab3d.js","labs3d.js","labs3d/calc3.js","labs3d/em.js","labs3d/la.js","labs3d/mech.js","labs3d/topo.js","labs3d/waves.js","life.css","life.js","manifest.webmanifest","mastery.css","mastery.js","mathtext.css","mathtext.js","methods.css","methods.js","methods/abstract.js","methods/calc1.js","methods/calc2.js","methods/calc3.js","methods/complex.js","methods/disc.js","methods/em.js","methods/found.js","methods/graph.js","methods/la.js","methods/logic.js","methods/mech.js","methods/number.js","methods/ode.js","methods/prob.js","methods/real.js","methods/stats.js","methods/topo.js","methods/waves.js","mira-briefing.css","mira-briefing.js","mira-motion.js","mira.jpg","mission.css","music/README.md","music/archimedes-at-dawn.mp3","music/asterism.mp3","music/celesta-drift.mp3","music/circuit-garden.mp3","music/entangled-tides.mp3","music/euclid-in-rain.mp3","music/fibonacci-snow.mp3","music/ghosts-of-the-wave.mp3","music/glass-orrery.mp3","music/golden-thread.mp3","music/lagrange-lanterns.mp3","music/light-between-galaxies.mp3","music/lucky-constellations.mp3","music/midnight-telemetry.mp3","music/monte-carlo-at-midnight.mp3","music/probability-cafe.mp3","music/proof-by-moonlight.mp3","music/recursive-lantern.mp3","music/red-giant-observatory.mp3","music/silver-superposition.mp3","music/starlight-roll.mp3","music/stellar-nursery.mp3","music/through-both-slits.mp3","music/tracks.js","music/velvet-transit.mp3","next-up.js","orbit/chance.webp","orbit/math.webp","orbit/mira-welcome.mp4","orbit/proof.webp","orbit/quantum.webp","orbit/science.webp","orbit/sky-chance.webp","orbit/sky-math.webp","orbit/sky-proof.webp","orbit/sky-quantum.webp","orbit/sky-science.webp","orbit/surveyor.webp","outpost-sky.css","outpost3d.js","pictures.js","pictures/abstract.js","pictures/calc1.js","pictures/calc2.js","pictures/calc3.js","pictures/complex.js","pictures/disc.js","pictures/em.js","pictures/found.js","pictures/graph.js","pictures/la.js","pictures/logic.js","pictures/mech.js","pictures/number.js","pictures/ode.js","pictures/prob.js","pictures/real.js","pictures/stats.js","pictures/topo.js","pictures/waves.js","planet.js","radio.css","radio.js","reading-links.js","reading.js","realm.html","realms/abstract/experiments-a.js","realms/abstract/experiments-b.js","realms/abstract/experiments-c.js","realms/abstract/experiments-d.js","realms/abstract/gen-a.js","realms/abstract/gen-b.js","realms/abstract/gen-c.js","realms/abstract/gen-d.js","realms/abstract/glossary.js","realms/abstract/missions-a.js","realms/abstract/missions-b.js","realms/abstract/missions-c.js","realms/abstract/missions-d.js","realms/abstract/pack.js","realms/abstract/practice-1.js","realms/abstract/practice-2.js","realms/abstract/practice-3.js","realms/abstract/practice-4.js","realms/abstract/practice-5.js","realms/abstract/practice-6.js","realms/abstract/practice-7.js","realms/abstract/practice-8.js","realms/abstract/variants-a.js","realms/abstract/variants-b.js","realms/abstract/variants-c.js","realms/abstract/variants-d.js","realms/calc1/experiments-a.js","realms/calc1/experiments-b.js","realms/calc1/experiments-c.js","realms/calc1/experiments-d.js","realms/calc1/gen-a.js","realms/calc1/gen-b.js","realms/calc1/gen-c.js","realms/calc1/gen-d.js","realms/calc1/missions-a.js","realms/calc1/missions-b.js","realms/calc1/missions-c.js","realms/calc1/missions-d.js","realms/calc1/pack.js","realms/calc1/practice-1.js","realms/calc1/practice-2.js","realms/calc1/practice-3.js","realms/calc1/practice-4.js","realms/calc1/practice-5.js","realms/calc1/practice-6.js","realms/calc1/practice-7.js","realms/calc1/practice-8.js","realms/calc1/variants-a.js","realms/calc1/variants-b.js","realms/calc1/variants-c.js","realms/calc1/variants-d.js","realms/calc2/experiments-a.js","realms/calc2/experiments-b.js","realms/calc2/experiments-c.js","realms/calc2/experiments-d.js","realms/calc2/gen-a.js","realms/calc2/gen-b.js","realms/calc2/gen-c.js","realms/calc2/gen-d.js","realms/calc2/glossary.js","realms/calc2/missions-a.js","realms/calc2/missions-b.js","realms/calc2/missions-c.js","realms/calc2/missions-d.js","realms/calc2/pack.js","realms/calc2/practice-1.js","realms/calc2/practice-2.js","realms/calc2/practice-3.js","realms/calc2/practice-4.js","realms/calc2/practice-5.js","realms/calc2/practice-6.js","realms/calc2/practice-7.js","realms/calc2/practice-8.js","realms/calc2/variants-a.js","realms/calc2/variants-b.js","realms/calc2/variants-c.js","realms/calc2/variants-d.js","realms/calc3/experiments-a.js","realms/calc3/experiments-b.js","realms/calc3/experiments-c.js","realms/calc3/experiments-d.js","realms/calc3/gen-a.js","realms/calc3/gen-b.js","realms/calc3/gen-c.js","realms/calc3/gen-d.js","realms/calc3/glossary.js","realms/calc3/missions-a.js","realms/calc3/missions-b.js","realms/calc3/missions-c.js","realms/calc3/missions-d.js","realms/calc3/pack.js","realms/calc3/practice-1.js","realms/calc3/practice-2.js","realms/calc3/practice-3.js","realms/calc3/practice-4.js","realms/calc3/practice-5.js","realms/calc3/practice-6.js","realms/calc3/practice-7.js","realms/calc3/practice-8.js","realms/calc3/variants-a.js","realms/calc3/variants-b.js","realms/calc3/variants-c.js","realms/calc3/variants-d.js","realms/complex/experiments-a.js","realms/complex/experiments-b.js","realms/complex/experiments-c.js","realms/complex/experiments-d.js","realms/complex/gen-a.js","realms/complex/gen-b.js","realms/complex/gen-c.js","realms/complex/gen-d.js","realms/complex/glossary.js","realms/complex/missions-a.js","realms/complex/missions-b.js","realms/complex/missions-c.js","realms/complex/missions-d.js","realms/complex/pack.js","realms/complex/practice-1.js","realms/complex/practice-2.js","realms/complex/practice-3.js","realms/complex/practice-4.js","realms/complex/practice-5.js","realms/complex/practice-6.js","realms/complex/practice-7.js","realms/complex/practice-8.js","realms/complex/variants-a.js","realms/complex/variants-b.js","realms/complex/variants-c.js","realms/complex/variants-d.js","realms/disc/experiments-a.js","realms/disc/experiments-b.js","realms/disc/experiments-c.js","realms/disc/experiments-d.js","realms/disc/gen-a.js","realms/disc/gen-b.js","realms/disc/gen-c.js","realms/disc/gen-d.js","realms/disc/glossary.js","realms/disc/missions-a.js","realms/disc/missions-b.js","realms/disc/missions-c.js","realms/disc/missions-d.js","realms/disc/pack.js","realms/disc/practice-1.js","realms/disc/practice-2.js","realms/disc/practice-3.js","realms/disc/practice-4.js","realms/disc/practice-5.js","realms/disc/practice-6.js","realms/disc/practice-7.js","realms/disc/practice-8.js","realms/disc/variants-a.js","realms/disc/variants-b.js","realms/disc/variants-c.js","realms/disc/variants-d.js","realms/em/experiments-a.js","realms/em/experiments-b.js","realms/em/experiments-c.js","realms/em/experiments-d.js","realms/em/gen-a.js","realms/em/gen-b.js","realms/em/gen-c.js","realms/em/gen-d.js","realms/em/glossary.js","realms/em/missions-a.js","realms/em/missions-b.js","realms/em/missions-c.js","realms/em/missions-d.js","realms/em/pack.js","realms/em/practice-1.js","realms/em/practice-2.js","realms/em/practice-3.js","realms/em/practice-4.js","realms/em/practice-5.js","realms/em/practice-6.js","realms/em/practice-7.js","realms/em/practice-8.js","realms/em/variants-a.js","realms/em/variants-b.js","realms/em/variants-c.js","realms/em/variants-d.js","realms/found/boxing.css","realms/found/boxing.js","realms/found/depot.css","realms/found/depot.js","realms/found/experiments-a.js","realms/found/experiments-b.js","realms/found/experiments-c.js","realms/found/experiments-d.js","realms/found/gen-a.js","realms/found/gen-b.js","realms/found/gen-c.js","realms/found/gen-d.js","realms/found/missions-a.js","realms/found/missions-b.js","realms/found/missions-c.js","realms/found/missions-d.js","realms/found/pack.js","realms/found/practice-1.js","realms/found/practice-2.js","realms/found/practice-3.js","realms/found/practice-4.js","realms/found/practice-5.js","realms/found/practice-6.js","realms/found/practice-7.js","realms/found/practice-8.js","realms/found/racks.css","realms/found/racks.js","realms/found/shuttle.css","realms/found/shuttle.js","realms/found/variants-a.js","realms/found/variants-b.js","realms/found/variants-c.js","realms/found/variants-d.js","realms/graph/experiments-a.js","realms/graph/experiments-b.js","realms/graph/experiments-c.js","realms/graph/experiments-d.js","realms/graph/gen-a.js","realms/graph/gen-b.js","realms/graph/gen-c.js","realms/graph/gen-d.js","realms/graph/glossary.js","realms/graph/missions-a.js","realms/graph/missions-b.js","realms/graph/missions-c.js","realms/graph/missions-d.js","realms/graph/pack.js","realms/graph/practice-1.js","realms/graph/practice-2.js","realms/graph/practice-3.js","realms/graph/practice-4.js","realms/graph/practice-5.js","realms/graph/practice-6.js","realms/graph/practice-7.js","realms/graph/practice-8.js","realms/graph/variants-a.js","realms/graph/variants-b.js","realms/graph/variants-c.js","realms/graph/variants-d.js","realms/la/pack.js","realms/la/practice-1.js","realms/la/practice-10.js","realms/la/practice-11.js","realms/la/practice-12.js","realms/la/practice-13.js","realms/la/practice-14.js","realms/la/practice-2.js","realms/la/practice-3.js","realms/la/practice-4.js","realms/la/practice-5.js","realms/la/practice-6.js","realms/la/practice-7.js","realms/la/practice-8.js","realms/la/practice-9.js","realms/logic/experiments-a.js","realms/logic/experiments-b.js","realms/logic/experiments-c.js","realms/logic/experiments-d.js","realms/logic/gen-a.js","realms/logic/gen-b.js","realms/logic/gen-c.js","realms/logic/gen-d.js","realms/logic/glossary.js","realms/logic/missions-a.js","realms/logic/missions-b.js","realms/logic/missions-c.js","realms/logic/missions-d.js","realms/logic/pack.js","realms/logic/practice-1.js","realms/logic/practice-2.js","realms/logic/practice-3.js","realms/logic/practice-4.js","realms/logic/practice-5.js","realms/logic/practice-6.js","realms/logic/practice-7.js","realms/logic/practice-8.js","realms/logic/variants-a.js","realms/logic/variants-b.js","realms/logic/variants-c.js","realms/logic/variants-d.js","realms/mech/experiments-a.js","realms/mech/experiments-b.js","realms/mech/experiments-c.js","realms/mech/experiments-d.js","realms/mech/gen-a.js","realms/mech/gen-b.js","realms/mech/gen-c.js","realms/mech/gen-d.js","realms/mech/glossary.js","realms/mech/missions-a.js","realms/mech/missions-b.js","realms/mech/missions-c.js","realms/mech/missions-d.js","realms/mech/pack.js","realms/mech/practice-1.js","realms/mech/practice-2.js","realms/mech/practice-3.js","realms/mech/practice-4.js","realms/mech/practice-5.js","realms/mech/practice-6.js","realms/mech/practice-7.js","realms/mech/practice-8.js","realms/mech/variants-a.js","realms/mech/variants-b.js","realms/mech/variants-c.js","realms/mech/variants-d.js","realms/number/experiments-a.js","realms/number/experiments-b.js","realms/number/experiments-c.js","realms/number/experiments-d.js","realms/number/gen-a.js","realms/number/gen-b.js","realms/number/gen-c.js","realms/number/gen-d.js","realms/number/glossary.js","realms/number/missions-a.js","realms/number/missions-b.js","realms/number/missions-c.js","realms/number/missions-d.js","realms/number/pack.js","realms/number/practice-1.js","realms/number/practice-2.js","realms/number/practice-3.js","realms/number/practice-4.js","realms/number/practice-5.js","realms/number/practice-6.js","realms/number/practice-7.js","realms/number/practice-8.js","realms/number/variants-a.js","realms/number/variants-b.js","realms/number/variants-c.js","realms/number/variants-d.js","realms/ode/experiments-a.js","realms/ode/experiments-b.js","realms/ode/experiments-c.js","realms/ode/experiments-d.js","realms/ode/gen-a.js","realms/ode/gen-b.js","realms/ode/gen-c.js","realms/ode/gen-d.js","realms/ode/glossary.js","realms/ode/missions-a.js","realms/ode/missions-b.js","realms/ode/missions-c.js","realms/ode/missions-d.js","realms/ode/pack.js","realms/ode/practice-1.js","realms/ode/practice-2.js","realms/ode/practice-3.js","realms/ode/practice-4.js","realms/ode/practice-5.js","realms/ode/practice-6.js","realms/ode/practice-7.js","realms/ode/practice-8.js","realms/ode/variants-a.js","realms/ode/variants-b.js","realms/ode/variants-c.js","realms/ode/variants-d.js","realms/packs.js","realms/prob/experiments-a.js","realms/prob/experiments-b.js","realms/prob/experiments-c.js","realms/prob/experiments-d.js","realms/prob/gen-a.js","realms/prob/gen-b.js","realms/prob/gen-c.js","realms/prob/gen-d.js","realms/prob/glossary.js","realms/prob/missions-a.js","realms/prob/missions-b.js","realms/prob/missions-c.js","realms/prob/missions-d.js","realms/prob/pack.js","realms/prob/practice-1.js","realms/prob/practice-2.js","realms/prob/practice-3.js","realms/prob/practice-4.js","realms/prob/practice-5.js","realms/prob/practice-6.js","realms/prob/practice-7.js","realms/prob/practice-8.js","realms/prob/variants-a.js","realms/prob/variants-b.js","realms/prob/variants-c.js","realms/prob/variants-d.js","realms/real/experiments-a.js","realms/real/experiments-b.js","realms/real/experiments-c.js","realms/real/experiments-d.js","realms/real/gen-a.js","realms/real/gen-b.js","realms/real/gen-c.js","realms/real/gen-d.js","realms/real/glossary.js","realms/real/missions-a.js","realms/real/missions-b.js","realms/real/missions-c.js","realms/real/missions-d.js","realms/real/pack.js","realms/real/practice-1.js","realms/real/practice-2.js","realms/real/practice-3.js","realms/real/practice-4.js","realms/real/practice-5.js","realms/real/practice-6.js","realms/real/practice-7.js","realms/real/practice-8.js","realms/real/variants-a.js","realms/real/variants-b.js","realms/real/variants-c.js","realms/real/variants-d.js","realms/registry.js","realms/stats/experiments-a.js","realms/stats/experiments-b.js","realms/stats/experiments-c.js","realms/stats/experiments-d.js","realms/stats/gen-a.js","realms/stats/gen-b.js","realms/stats/gen-c.js","realms/stats/gen-d.js","realms/stats/glossary.js","realms/stats/missions-a.js","realms/stats/missions-b.js","realms/stats/missions-c.js","realms/stats/missions-d.js","realms/stats/pack.js","realms/stats/practice-1.js","realms/stats/practice-2.js","realms/stats/practice-3.js","realms/stats/practice-4.js","realms/stats/practice-5.js","realms/stats/practice-6.js","realms/stats/practice-7.js","realms/stats/practice-8.js","realms/stats/variants-a.js","realms/stats/variants-b.js","realms/stats/variants-c.js","realms/stats/variants-d.js","realms/topo/experiments-a.js","realms/topo/experiments-b.js","realms/topo/experiments-c.js","realms/topo/experiments-d.js","realms/topo/gen-a.js","realms/topo/gen-b.js","realms/topo/gen-c.js","realms/topo/gen-d.js","realms/topo/glossary.js","realms/topo/missions-a.js","realms/topo/missions-b.js","realms/topo/missions-c.js","realms/topo/missions-d.js","realms/topo/pack.js","realms/topo/practice-1.js","realms/topo/practice-2.js","realms/topo/practice-3.js","realms/topo/practice-4.js","realms/topo/practice-5.js","realms/topo/practice-6.js","realms/topo/practice-7.js","realms/topo/practice-8.js","realms/topo/variants-a.js","realms/topo/variants-b.js","realms/topo/variants-c.js","realms/topo/variants-d.js","realms/waves/experiments-a.js","realms/waves/experiments-b.js","realms/waves/experiments-c.js","realms/waves/experiments-d.js","realms/waves/gen-a.js","realms/waves/gen-b.js","realms/waves/gen-c.js","realms/waves/gen-d.js","realms/waves/glossary.js","realms/waves/missions-a.js","realms/waves/missions-b.js","realms/waves/missions-c.js","realms/waves/missions-d.js","realms/waves/pack.js","realms/waves/practice-1.js","realms/waves/practice-2.js","realms/waves/practice-3.js","realms/waves/practice-4.js","realms/waves/practice-5.js","realms/waves/practice-6.js","realms/waves/practice-7.js","realms/waves/practice-8.js","realms/waves/variants-a.js","realms/waves/variants-b.js","realms/waves/variants-c.js","realms/waves/variants-d.js","rivet-grid.css","rivet-grid.js","rivet.css","rivet.js","run.js","save-store.js","save-transfer.js","scene3d.js","sector-scene.js","shell/catalog.js","shell/finder.css","shell/finder.js","shell/home.css","shell/home.js","shell/review.css","shell/review.js","shell/shell.css","shell/shell.js","shell/vendor/THREE-LICENSE.txt","shell/vendor/three.min.js","signkey.js","skip.js","skyfield.js","slips.js","stellar-maps.js","styles.css","surveyor.js","system-map.css","system-map.js","teaching.js","try-first.js","tune.css","tune.js","update.css","variants.js","voice/index.js","voice/mira-frames-0.webp","voice/mira-frames-1.webp","voice/mira-frames-2.webp","voice/mira-frames-3.webp","voice/mira-frames-4.webp","voice/mira-frames-5.webp","voice/mira-frames-6.webp","voice/mira-frames-7.webp","voice/mira-frames.js","voice/voyage-frames.js","voyage.css","voyage.html","voyage.js","voyages.js","voyages/applied.js","voyages/science.js","welcome.css","welcome.js","worlds.css","worlds.js"];
var HASHES=["a37a1e6f7536","2e405a9735b5","261a3a798482","4a33244b3f11","af2683cd005f","05923f53d2e5","039b0515ce9d","cea4dfda6128","931f011bf08a","899c0d8b9653","73ef97cc64a3","5bc8527ad541","a9b546994df5","9468a432cfb5","cb300f07866f","51989b13b5ba","8715a1f92877","6aaf64010f03","71f49f2f0bdb","c6b74f163e40","da19b60d0c8c","849b211577b7","d93a50750406","cc4246a91da2","94850076cc3d","0a459eb052d4","5910dec02ef1","ca20c1077c9a","0f110982d374","27c1a0ef9935","0095ddd8fe07","aaf8d3648e66","041237a4ed79","b8c11c611a43","644cb2c8c6c5","b7e88fd57b7b","ed201d1a822d","7629ddbc2124","66f203b01712","c27a3c53c3be","3752f3784da0","18a4de52385f","8b74e9bc6e41","0640890476fc","161f8abd6e96","1534382892be","b0be0dcb8340","fad281189982","c9291128b2ed","86c42442f60f","d942245c7b76","e62de963c159","cba35cea6ba6","a78715d38868","086a049b3717","c110b9b55faf","0b6477d21880","e86f75aaf707","b5ce4ce66dbf","074ac322769b","ae70ed832c6e","6b3f5ae07fbc","1f424e05b1f7","3d3a83f06ae3","7ca4d81bbfeb","1cbe0cd7d07a","8b444eb8c3b6","550b9ad056e4","732a8fb5d4f5","b14d39495584","c008e684a0be","0dfb732673ad","7730ac2a1ee4","ec9d9e2726ce","70dd7933149d","7f0426d95bca","9492decfa8b1","372aa17a2af7","56a05b5e08ce","953a1b43d74e","0b68327c8f26","de5f2562c353","8d67343ee350","b47e5ea114d2","74fd016e4387","550fd5dacdac","c14d8a2f0581","2a8a83b6c16a","4514a1b9e5a7","d6378d74c04b","15d54e054f9e","28a05bc08be5","940852b331df","f1a46b713bcc","382893b71d05","53519adb152c","a6c9c93ed57c","d835a2f3bcc3","e4c3937bdbfd","92a3caeff669","8ffb88b34e5d","945c313c2958","65f831ecc4d8","ffc2764ee5fd","636f771d390e","8d505e36c652","f9e8d4f55ae4","04bc531e2428","0f2a648a2e9b","06b9d81f2610","7ee36cd26240","578cfb53a21b","0df22128af8a","49c47ecc4610","e50bfe5564a6","23d30842b29c","62eaf67aeba9","678468c696e9","d795edec5855","3f30b58cfacc","2d7b73b12959","faefac9eb722","95d6ad375b47","a51a9146f08d","9f0d87fc7b07","9124db337a93","06ef65c4899f","b20632f92a47","03631e7b3513","da3a659738b9","35b8c2dd78c5","40aec227a15f","d306faa7fe4a","aff504ed7abd","dc9230525e26","8f5d721aff40","8e36d9815252","0cc174541bcd","bf331af8c2fc","eac5c5749454","6da232301a62","1b263b2363cd","5feddcbde076","a983c3b2c1d3","e6ee9d20405e","3a7caf5f573b","f2f7ce57cce9","37cf3bf055f1","553515193452","023977dedf1f","c6e7bc4764ae","ee7c67656f34","042abd36b84a","9496973b36bf","996626ee11ad","3eaca2b91a98","f0ab7beb547d","5004e943ef74","151d4d362078","92c3a032124f","ee3d67eeefe0","47c8921254c0","d10578dc7f76","7d99c2719b7d","3c10e42e6e92","abb2a32e9b28","feea4a5a8bb9","043a619286c1","ae49d4f3c878","be331add9e7b","041a1d002910","2550b8a414d0","18663294e241","795cd3ff38f6","23739c855698","d358fd77a24f","29540bac71e9","68f2d9321e70","deaeace5f748","9cf12c0cd997","cddd9a287315","136cf6db6afb","7bdf35e3c6ce","e373ec5dd9a2","e985f6330fc6","67a8db4c9695","c8d1715a61fd","454498197124","49f046d94834","4f330d55df09","cfa9f9d4cf89","290481a2fcd7","d27c065c8e93","142242a36912","aecc419ccb36","67d62115d797","d18f78a051f0","f8ad5a13c9d7","049b4fb9870a","0d7ed496a2e5","eef879d15469","d44ffa59209a","ce5cb34cfea5","e93127c3d421","ed91db255aa9","bb1ef14171a0","b86f414d1cdf","ce3a9b62c6c4","94710ee60cea","4451debc698e","b4bbf083de6c","17538e43186e","3f0e227a04b5","f2a031c84bbe","ba9459cb6870","d7717a495b5b","ecb032647851","9dae70fb260d","8719fdfac863","0631c0642b06","cb196a64c133","0d03fb2a0c49","b4aaa5387de6","b829f7de6615","eee3d2bf4298","8eccb8646d3c","93f22e6a06f7","07b8cc9ec1f7","a0e3cb8fd69b","7b98211df85d","838e7f73b976","f5f128c02bbe","58c8fe8d59cd","61179732211d","c9872f3b06e8","5b4095eb7454","81fbb7d1691c","2fb104a42fa6","cab25dab623b","a4c1d8569a8f","da2a7db4cf1f","5c10b1417984","890cc70ddd14","83a75e5c3623","8e2b34d061b7","93f676447e50","e3aad30cac2a","53d496fa3439","efeeee48f98c","2927fcf00c70","d5484258dc05","034532c3407a","f612f67829f1","893d391d821b","401b43dc9124","325f23fe0900","58b1c2c10a44","ea8dac7a0d81","fcaa09d5c5d8","34dec7179b01","f46fa3f5532b","3e933983d406","af3c0661293c","f2ffa32e946d","a504c8a4032b","1015f1b93b1d","99708244ee17","636cfc019352","02fdcdebaa3c","4f560ab38a25","d7bd8f9b075b","e10134596ca6","bd96475b30fd","cd3b458ed63b","58f041e08e9b","17fb644745e8","25f94c59074f","0a48578690a1","f262e77490da","d90ca8101f96","b8f19a1bd0f4","30657f2c8364","acc216f52f9f","cd59f672db7b","28ae276d3ad9","1bfff60418af","72b80d14886f","9c7f8c09eb50","c0eb0bfad5eb","546270618b63","b81eefc1afb0","40b42b480031","62c2d2f4e32a","86f1c2f16304","ff170e8d5a37","7869b3ff8136","ecbd9b85c1ec","a0929fbeb496","3a96aa5783cc","c604cf72c017","345ed1361d89","b2a1f0162727","d28f5de63696","0bc776beef52","672e586a6a2f","1107e23ee600","4fa05d677ff8","9f8f189fdd76","0423f5274849","8e899f418707","bcbfb84f60ed","b76da8e22a63","823789043c9c","051a3646bcff","9f654c54ecbb","7b20579ab18c","387433574d99","64dde0f49995","a93602c78396","53205cb4f4c9","4abf24dee0d4","f49ba83ce928","01cd9fe898d7","af065d482cd7","8a6f61dfc910","a86955175bad","a2f473edeae9","445d0511b668","07c1c2b739da","c1d2da4e6fe2","83739e0ceae5","32227db9ae35","80622c998e91","807bfd75b5ff","5f475e533fc2","ee167e56e24c","ae5292cdfd43","c026b25c333b","c467c87373f0","2b24594424ba","e37a755c06df","d36d2f8620f8","e83ace8d8d4f","7bbe22f889fa","ffdd4b3f1367","a818ebc8eac8","6daec54f2bac","e4a8f8f79c70","5195028dd154","f7217f1d25eb","45efe3e551ad","4fc172c76816","db8a7f536994","0315de497c48","4870ee4952af","4e0b789b8269","0a20c3e1184e","435f6000abd5","ce93fdc89ff1","075c13a956dc","16bb908194b4","34198848e31b","d3aa680c3d5e","ca126fcc586b","5e581780728c","f3683deb64bd","251f187c9ea3","d6d653e25869","86107fe6f93f","5d9d75858ce3","64c91283208c","90c0093a820a","b66ee8ac5f09","bb6a32e94dd2","f73ee55f74ef","f08116602a22","6e246fa1d37e","db007eb16cce","28ae9965d3ca","1cdd0f9f21de","c959a2e51660","1e3185230a8d","43b6d5306600","94ba0beb587a","08b6402f41ed","bbd324bdbf66","c72dd03e3a88","50e28cdf5267","f3b9f6bb2c38","f4011c957b6b","b3b05f647387","de531de180de","2534921c72ff","06d179801caf","4710b89041fd","76531ad80824","859fd3861ac0","2743b2d8e9c1","f67c0583c2e3","b014ba5901e1","9ae730143cb9","cdc5aa0c82b0","c0e10ac965c6","8595c37ad8b2","7043732e1818","93abf3488314","127a4b054c3e","894ed16c3aa8","9fc42c70f8b4","7e2bec6237e8","840641149b97","105f336ae8e1","37f5f2607057","1436f3442a67","128bb25fccb2","c86eae38279a","ba0e26738658","cfbd321c8748","91cf6d10ac96","d2d160bd9a07","28445f5d059c","e7fdfe6fa79c","cc47ccb54412","ec2143b1dc45","51e327b0de7a","c679c1ee8c87","635d7b576c45","26e6a9fea278","82b14a8cfd6a","960195912811","7b2855e831d3","6db4fd2da715","5e737cf07c9f","b5bc5ef545d9","cb5ce558dae8","b7320ddf3511","eead553195ba","33a3bfa7415c","e6bb909b8c63","06df783deddc","8766d2056961","3c33fdf85368","21910f917c22","16db7dc0bc21","c652d7ad8600","5dc0a880b48e","9d43e6b6f863","2a123e348d5e","adf1034a3068","5b2a4694ead7","8e781d3b34ea","410ed8b9c9e7","479bdcc950f0","590addc19523","3abdc9501811","f09e1e3f89f9","2168272a0e05","391ec042bb80","1fe815eb0d63","15d4c2a6fb53","bf6dc30a8ecf","b24451ee7e4f","b15f3b8d5d8e","8900b6ea2615","7c0b514c4194","abc9b3a4842d","d2791c971af7","df8d3cb396b6","e6bc232d6160","1b46a3790349","1847bbb08eba","e397ead43230","d4ba0477ca00","67f1abb2e442","4d60527e60d9","8b57d70cf67e","df028bfa7332","5941608a1fd6","b23710c6aff5","29d33eb741ef","f320f0a04cfe","a218a208c38b","b255278f3e83","89fea3ba05d8","3fd85d4a9f27","14ad5b8b346b","ce2751b25444","4aaa5d6cc477","f830441e5931","b55ad06050ef","f1e658d02283","bec37e599ee3","eb3e937918dd","b122c56a9a08","34886fcfd77c","29161624c3b4","63475f150000","ff797bddec4b","e0c5584b1a4b","665a9e312898","721a87ade7a9","1e43c9db6219","ba8a3cb15ed8","c8931eafc5e0","51197ef39490","25e8596e1071","5749858f6100","8fad0766b9b3","150a279b5468","99a38bd8eefc","f23d3bb68e77","fa8afde79c06","a114cffb8ba4","74631b198491","96af6f45bbc5","edc54d65c068","5b8025eecda9","cecf46e5e6d3","601496928726","6c18fd6e853c","7cf7f351ac5b","1c385953f26e","8f9afe5495ed","7600afa04b18","1befabdcac65","7d39327ccbdc","2ee0e5ba51ac","478a8cfdbd53","b9d27b105475","8428d0851b25","302cf01d7bf8","09b5320bd904","6b78d9e7ab11","2d76a4a22cec","f3f856ec1b7e","2694f4817ed7","c31ce6c9fba1","a72296d086cb","86e4992d9a41","6506ec88f8fe","41f28858ca4e","ba2f938c6b37","060615a64559","df3f21cd542c","f1633475c00b","660390dd7ef7","61e6138e498e","34355b987c55","545a679190a9","e94a88d90e62","cdd1ee24d1e7","177ee23c2d5a","dca3adf1ccb0","7fd814ab9214","c9698d6adc18","457f4f58941a","21723e93289d","e3037a4a5c20","2a81da9476d2","27c538722ce9","f7df6fe4e5fe","e3929466d42f","b89ac304eac1","32de7d6652d8","a5b9a04f855f","010235058215","22aa17414298","181a455e606f","f3799d249da6","a167a2345516","28f083c3cfec","7e7ba2d52fc0","2150f185d250","38a5668dc0f3","835d7e0095a8","6d673bb9cc75","3d922ced4eed","579743a53d68","5dc3ffd705ba","f2119ecdb8da","a56c2c25422a","269c6bed48ad","562f60e2e57c","7375b05b4ad0","6b628b43f147","f7369cba5c9f","eadb2021fddb","eea919670663","9660bd22f721","df6045518e6f","b5a62bf61ce6","760a678abcc9","74b8fe7e1d82","3ba4fd25e9cc","7495d0093209","205eccf0e877","2f0934a89e68","9ca6fbfaaf1b","cf2e8dc226fd","154c13562e72","9d400fb0a5b8","a4689bb9febb","5bc80a3dbccb","209126c30f8a","96a529b2cd8d","c8aa85eb3f07","8fa1bf3c4635","be4e46a62018","c301fdde546c","ca8e97cfbec0","af1a407bd950","5de20fd42878","88e85394f21c","d53ba23156d2","e872854f1286","73a27a090679","c4f6404e34d8","81c4dc2b9b04","2aec4b661bfa","1dda94b1abbf","ca7a9e38297a","9567345a27ee","55cf02f3b22d","d3821463e613","99c76054a612","d31dfed33351","e1d62ce2ff63","d804cb6b5555","15bb0f9b7014","1521b19f05ad","79b62f16bfd0","ded8e94b77aa","8b2e2528cf6c","ab6c23d6ea65","4fedcc6ae726","384e3651f18c","0f91150612db","093fef1102a2","50375256ac19","539b5fa90475","5c9a5ab0871d","b1621e2be51b","043b26b48bac","d41d124c75d8","45141d36dabe","03fce2346dbf","f2312a2ec56a","4fe1455fcc82","c35b48bb28f6","63c2cdff9d07","803d93e1c6ce","26b2e1077bdd","b4e5c7e8a649","e207b328e7e1","34ea69d8aa7e","94d935e02a07","cb3b4575031b","ead8c693da37","bd8720fdc573","0488552f7e20","2e2fbaf72b9a","12aa1ff69b16","9ed0d9b60956","1d0ddba866f5","a0689fdf49fa","841fa61d6ef9","ba9cf3a516a9","551b76dc87d1","27dfed0045b8","574c48d9281a","c898e69dccbf","6ee7d3bb3125","c767daee85b0","73ccc395ee5f","d6e1e062fa0d","6981ab633514","b10fba042ec4","f7f94464bcd7","2493f224d389","77ad5d1e001a","a439c139edc9","740656c7d81b","b9f1afd240b5","7b76d14f997a","f3845af42dab","55b0cc6d249e","3358f9e90386","170c6789f432","03d742431f59","98aa8b7369fd","7f217c0eea5e","08509f310c4c","9226f94f5e27","ac2b567c6daf","ed037613490a","078f0d21527a","b48a87598e86","831a8031eb0c","44be50a52d79","4f73c85b23fa","44c553f2e53c","006120541b77","66ecd7d9ec75","8036973f5b04","008989d3df57","165a1aaedef1","5c7a304f6b78","a2526bfd5d3f","80570bb5b955","78f2af1ec716","150c0aaf99f9","0b71e409a71a","c199131dfbf2","a598bcaf3aba","19ba93f4b8dc","04745ca68523","45bdb043c745","1c5e21e41a5d","73b5928382a5","dc547b36bcba","b8e98563d55b","2c8ab0503195","57cf71b67b3b","e7d38b4583d6"];
/* precache:end */
var PREFIX='mathcosmos-',CACHE=PREFIX+VERSION,TIMEOUT=3000,PARALLEL=8,RETRY_WAIT=800;
/* Written into a cache last, when every file of the release is in it. */
var DONE=new URL('precache-complete',self.location.href).href, HOME=new URL('index.html',self.location.href).href;
/* File -> hash. A precache block written before HASHES existed has none: then every file is downloaded. */
var HASH=(function(){
  var h={};
  if(typeof HASHES!=='undefined'&&HASHES&&HASHES.length===FILES.length)for(var i=0;i<FILES.length;i++)h[FILES[i]]=HASHES[i];
  return h;
})();

/* Cache key: the file itself, without ?query or #hash (realm.html?realm=la and ?realm=found are one file). */
function keyFor(url){var u=new URL(url);return u.origin+u.pathname}
function sameOriginGet(req){
  if(req.method!=='GET')return false;
  try{return new URL(req.url).origin===self.location.origin}catch(e){return false}
}
function wait(ms){return new Promise(function(r){setTimeout(r,ms)})}
/* The cache with that name, when it holds a whole release; otherwise nothing. Never creates a cache. */
function complete(name){
  return caches.has(name).then(function(there){
    if(!there)return null;
    return caches.open(name).then(function(cache){return cache.match(DONE).then(function(done){return done?cache:null})});
  });
}
/* The most recent other complete MathCosmos cache, with the file hashes its DONE entry lists; or nothing. */
function previous(){
  return caches.keys().then(function(names){
    var older=names.filter(function(n){return n.indexOf(PREFIX)===0&&n!==CACHE}).reverse();
    return older.reduce(function(found,name){
      return found.then(function(hit){
        if(hit)return hit;
        return complete(name).then(function(cache){
          if(!cache)return null;
          return cache.match(DONE).then(function(done){return done&&typeof done.text==='function'?done.text():''}).then(function(text){
            var m=null;try{m=JSON.parse(text)}catch(e){}
            return m&&m.hashes&&typeof m.hashes==='object'?{cache:cache,hashes:m.hashes}:null;
          });
        });
      });
    },Promise.resolve(null));
  }).catch(function(){return null});
}
/* One file straight from the server (cache:'reload'), tried twice. */
function download(f){
  var url=new URL(f,self.location.href).href;
  var attempt=function(n){
    return fetch(new Request(url,{cache:'reload'})).then(function(res){
      if(!res||!res.ok)throw new Error('MathCosmos offline copy: could not download '+f);
      return res;
    }).catch(function(err){
      if(n>0)throw err;
      return wait(RETRY_WAIT).then(function(){return attempt(n+1)});
    });
  };
  return attempt(0);
}

self.addEventListener('install',function(e){
  /* Every file, copied when unchanged or downloaded, 8 at a time. All of them or nothing. */
  e.waitUntil(caches.open(CACHE).then(function(cache){
    return previous().then(function(prev){
      var queue=FILES.slice(),failed=null;
      function one(f){
        var key=keyFor(new URL(f,self.location.href).href);
        var same=prev&&HASH[f]&&prev.hashes[f]===HASH[f];
        return (same?prev.cache.match(key,{ignoreVary:true}).catch(function(){return null}):Promise.resolve(null)).then(function(hit){
          if(hit)return cache.put(key,hit);
          return download(f).then(function(res){return cache.put(key,res)});
        });
      }
      /* A worker takes the next file until the list is empty or a file has failed for good. */
      function worker(){
        if(failed||!queue.length)return Promise.resolve();
        return one(queue.shift()).then(worker,function(err){if(!failed)failed=err});
      }
      var workers=[];for(var i=0;i<PARALLEL;i++)workers.push(worker());
      return Promise.all(workers).then(function(){if(failed)throw failed});
    }).then(function(){return cache.put(DONE,new Response(JSON.stringify({version:VERSION,hashes:HASH})))});
  }).catch(function(err){
    /* Drop what was half filled. A cache that was already complete (the same release, installed before) is kept. */
    var fail=function(){throw err};
    return complete(CACHE).then(function(cache){if(!cache)return caches.delete(CACHE)}).then(fail,fail);
  }));
});

self.addEventListener('activate',function(e){
  var claim=function(){return self.clients.claim()};
  e.waitUntil(complete(CACHE).then(function(cache){
    if(!cache)return; /* cannot happen after a good install; if it does, the older offline copy is left alone */
    return caches.keys().then(function(names){
      return Promise.all(names.map(function(n){if(n.indexOf(PREFIX)===0&&n!==CACHE)return caches.delete(n)}));
    });
  }).then(claim,claim));
});

/* The offline answer for a request, from this release's complete cache only. */
function offline(req){
  return complete(CACHE).then(function(cache){
    if(!cache)return;
    var key=keyFor(req.url);
    if(key===DONE)return;
    return cache.match(key,{ignoreVary:true}).then(function(hit){
      if(hit)return hit;
      /* A folder address ("/vector-guild/") or an unknown page offline: the home page. */
      if(req.mode==='navigate'||/\/$/.test(key))return cache.match(HOME,{ignoreVary:true});
    });
  });
}

/* Pages (client ids) that took an answer from the offline copy; the newest 64 are kept. A worker that the browser
   stopped forgets them, and their next file simply races the network again. */
var fromCopy={},copyOrder=[];
function useCopy(id){
  if(!id||fromCopy[id])return;
  fromCopy[id]=true;copyOrder.push(id);
  while(copyOrder.length>64)delete fromCopy[copyOrder.shift()];
}
/* The same request, revalidated with the server. A navigation cannot be copied with new options; its address is
   all a static site needs. */
function revalidated(req){
  if(req.mode==='navigate')return new Request(req.url,{cache:'no-cache',credentials:'same-origin',redirect:'follow'});
  try{return new Request(req,{cache:'no-cache'})}catch(e){return req}
}
function answer(req,client){
  if(client&&fromCopy[client])return offline(req).then(function(hit){return hit||fetch(revalidated(req))});
  return new Promise(function(resolve,reject){
    var settled=false;
    function finish(fn,value){if(!settled){settled=true;fn(value)}}
    /* After the time limit (err null) or a network failure (err set): the offline copy if it has the file.
       Without it, a failure is passed on and a slow network is waited for. */
    function fallBack(err){
      offline(req).then(function(hit){
        if(settled)return;
        if(hit){useCopy(client);finish(resolve,hit)}
        else if(err)finish(reject,err);
      },function(){if(err)finish(reject,err)});
    }
    var timer=setTimeout(function(){fallBack(null)},TIMEOUT);
    fetch(revalidated(req)).then(function(res){clearTimeout(timer);finish(resolve,res)},function(err){clearTimeout(timer);fallBack(err)});
  });
}

/* Media elements ask for byte ranges even during offline playback. Serve
   the same version as the installed app. Narration is streamed separately. */
async function bundledMedia(req){
  var hit=await offline(req);
  if(!hit)return fetch(req);
  var range=req.headers.get('range');
  if(!range)return hit;
  var part=/^bytes=(\d*)-(\d*)$/.exec(range);
  if(!part||(!part[1]&&!part[2]))return hit;
  var blob=await hit.blob(),length=blob.size;
  var start=part[1]?Number(part[1]):Math.max(0,length-Number(part[2]));
  var end=part[1]&&part[2]?Math.min(length-1,Number(part[2])):length-1;
  if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+length}});
  return new Response(blob.slice(start,end+1),{status:206,headers:{
    'Content-Type':blob.type,'Accept-Ranges':'bytes','Content-Length':String(end-start+1),
    'Content-Range':'bytes '+start+'-'+end+'/'+length
  }});
}

self.addEventListener('fetch',function(e){
  var req=e.request;
  if(!sameOriginGet(req))return;
  if(/\/(orbit\/mira-welcome\.mp4|music\/[\w-]+\.mp3)$/.test(new URL(req.url).pathname)){
    e.respondWith(bundledMedia(req));return;
  }
  if(req.headers&&typeof req.headers.get==='function'&&req.headers.get('range'))return;
  if(req.destination==='audio'||req.destination==='video')return;
  e.respondWith(answer(req,req.mode==='navigate'?e.resultingClientId:e.clientId));
});
