# Statistics and Genesis observatory checkpoint

The playable code on branch `stem/statistics-atlas` is `092c64d1c`. The offline version is `77cf3adaa144` with 1,693 entries. This is a local test build. The report describes tests with simulated players. The original [review findings](review-disposition.md) are historical. No additional outside reviewer has accepted these changes.

## Try the build on this Mac

[Visual comparison and narrated recording](http://127.0.0.1:45357/) · [Temporary telescope demo](http://127.0.0.1:45355/tour.html?stage=telescope) · [Statistics with a persistent notebook](http://127.0.0.1:45354/learn.html#statistics) · [Earlier voice comparison](http://127.0.0.1:45356/)

Select **Explore telescope in 3D**, then **Align telescope**. Drag to interrupt or align again for the second target. The temporary demo resets when reloaded. The local game keeps saves per browser and port.

Evidence paths below are relative to the private `CosmosSTEM/source` copy. Media, emulator profiles and the original curriculum are held outside Git. To restart a stopped preview, run the corresponding command from that directory. Each uses a separate process. Keep the port for the saved game.

```sh
node -e "require('./qa/preview-site.js')(45354).then(s=>console.log(s.url))"
node qa/stem/preview-stages.cjs
node qa/stem/restoration-review.cjs serve ../Mira-Restoration
node qa/stem/swarm-review.cjs serve ../Genesis-Statistics-Review
```

## Findings and changes

| Prior finding | Change and evidence |
| --- | --- |
| Opus F1 and F7 | New attempts use edition 3. After the authored items, a fresh record replaces the two-file recombination. Some later tasks reverse the reasoning and ask which study supports a stated conclusion. Archived keys retain their meaning. Quartile problems state the Type 7 convention. The [history checks](../../qa/stem/transfer-history.test.js) compare the first 100 displays within each of 120 missions. Templates recur. |
| Opus F2 and Neon F-02 | [All 30 practical missions](retry-practicals.md) change the next task and its key. [The extended run](../../../evidence/swarm-final-ML8WIv/all-practicals.log) compared 3,000,030 adjacent pairs and independently solved 3,870 prompts. Counting cases 4 and 17 can share a roster with different surrounding questions. Keep the current sequence stable for existing saves. |
| Opus F3 through F5 | [New rehearsals](project-swarm.md) use two unseen samples and retain failed checks. The earlier unusually precise example has context from 11,954 simulations. A rejection clears three sample-specific fields. Re-entering an older value no longer drops it from the saved record. Independent R checks and previous report hashes passed. The Scholar review is locally attested. A file cannot establish a human reviewer's identity. |
| Opus F6 and F8 | Requested precision is explicit. Restoring an older or divergent notebook carries forward the highest previously exposed case even if the incoming history has more answers. Hints and disclosures never count as independent mastery. A wholesale replacement of browser storage is outside this protection. |
| Neon F-01 through F-07 | Diagnostic entry, live skip links, film exits, keyboard focus, reselecting the same review, interrupted reads, multi-tab errors, signed answers and saved numeric edits were exercised in [Chrome and WebKit](project-swarm.md). Each passed 59 targeted checks plus 30 navigation checks. A competing save tells the reviewer to reload. |
| Neon F-08 | Plots preserve signed, fractional and all-zero domains. Browser checks covered 320 to 1366 CSS pixels and double text size. The [Chrome](../../../evidence/crumb-target-Pv73Px/chromium.json) and [WebKit](../../../evidence/crumb-target-Pv73Px/webkit-Alt-Tab.json) checks measured 72 breadcrumb targets at least 64.96 by 44 pixels. macOS WebKit used Option+Tab for link navigation. |

The [early checks](../../qa/stem/transfer-early-oracle.test.js) worked through 3,400 generated cases, 2,100 numerical solutions and 816 routed checks. [Later checks](../../qa/stem/transfer-oracle.test.js) exercised the other 86 missions across countries 5 through 15. The [42 local suites and scripts](../../../evidence/swarm-final-ML8WIv/results.log) passed with `STEM_ORACLE_R=1`, including [306 research comparisons](../../../evidence/swarm-final-ML8WIv/research.test.js.log). [Chrome](../../../evidence/tour-chromium-BIscM4/tour.json) and [WebKit](../../../evidence/tour-webkit-3POaow/tour.json) each visited 105 cities and 15 capitals. Both stopped at 119 stars pending defense. Fictional review, revision, stale-file rejection and reload exercised the 120th star. There were no layout overflows or page errors on those tours.

## Graphics, sound and performance

The [restoration report](RESTORATION.md) traces the earlier loss of sky depth and voice continuity. For this pass the existing four-second Google Flow clip informed twilight lighting, brushed metal and movement. The player uses original geometry with a slotted rotating dome, separate elevation axis, cable runs, rails, mountain silhouettes and fixed stars. Telescope bearing crosses north from 319° to 27° while tilt changes from 23° to 34°. Reduced motion snaps to the target. This is an illustrative mount, without a calibrated astronomical coordinate system. No new Flow request or upload was needed.

[Before](../../../evidence/telescope-chromium-lzDxws/01-opening.png) · [After](../../../evidence/telescope-chromium-CK68Vj/01-opening.png) · [Aligned on Android](../../../android-check/evidence/statistics-hls13eqh/09-aligned.png) · [Gameplay](../../../evidence/arrival-TTb3it/Arrival.mp4)

The capture precedes the two subsequent notebook corrections. The telescope, film and sound assets are unchanged. The four-second slew begins at 38.267 seconds in the 58.50-second recording. The interactive viewer is silent. Two frame holds of about 0.30 and 0.20 seconds occur in the greeting and request log. The mix measured −18.3 LUFS and −3.8 dB true peak. The clip is a review capture. Use the live viewer for motion testing. Both [Chrome](../../../evidence/swarm-review-chromium-Et0oNS/checks.json) and [WebKit](../../../evidence/swarm-review-webkit-iWM9IE/checks.json) verified the final preview. Earlier renderer captures measured 69 draw calls, 42,147 triangles, seven textures, no idle redraw in 400 ms and six disposals for six mounts. A forced fallback remained usable.

See [Android timing, memory, APK and reproduction](android-swarm.md). The paired emulator comparison isolated the globe change. Rotation to draw fell from 194.3 to 35.4 ms and map transitions from 50.9 to 30.8 ms. Short-run memory grew by about 6.5 MB. The longest within-swap frame gap grew from 16.8 to 29.2 ms. Cold startup was inconclusive. The final separate instrumented package passed the eight-star route, swipe, zoom, reset, 4.002 s slew and closure during motion. The private uninstrumented test APK has a separate ID and no production update capability.

Upgrading from [the restored build in Chrome](../../../evidence/restore-offline-chromium-wstX2p/result.json) and [WebKit](../../../evidence/restore-offline-webkit-7eM4XU/result.json) reused 1,674 files and transferred 347,907 bytes of changed resources. Each passed 147 offline media range checks plus lesson and preference recovery. The earlier [Chrome](../../../evidence/restore-offline-chromium-V4eLYd/result.json) and [WebKit](../../../evidence/restore-offline-webkit-n33c11/result.json) migration from `76e8353` passed as well. A [desktop Chrome run](../../../evidence/runtime-3FykMu/result.json) exercised 105 offline ranges, 20 navigation cycles and the graphics fallback. Physical Android Chrome, retail Safari, assistive technology, listener approval and distribution rights remain open.
