# Local review builds

From the repository root, stage the intended files explicitly. Keep the work of other subjects outside that set. Run `git diff --cached --check` and inspect the staged paths. A review directory has three children, `old` for a clean upgrade reference, `source` for the staged build, and `evidence` for this run’s reports.

`node tools/stem/verify-tree.cjs DEST PREVIOUS` needs a new empty destination. Pass a previous review directory for reuse or omit it to write fresh files. For each regular file the tool checks a previous copy against the expected Git blob. Where supported, it makes an independent filesystem clone. If the file changed, it reads the working file only when its bytes match the index, otherwise it requests the exact staged blob from Git. It verifies all output bytes again. No hard links are used. On macOS the native clone helper uses Python 3. An unsupported clone falls back to a new copy.

The emitted `evidence/snapshot.json` counts files and logical bytes. These figures describe how much data was cloned. They do not measure physical volume savings. The pinned legacy reference is `c76225a4b`. This tool supports this project’s regular files without submodules or links.

Generate and verify the worker in the fresh copy with `node tools/build-sw.js` then `node tools/build-sw.js --check`. Verify world metadata, installer tests, every subject and independent check, and replay journals from the last checkpoint. Always compare the final staged worker, runtime, tools and QA files with the tested build before committing.

## Evidence policy

The preview and journey suites keep every image by default. With `STEM_PROOF_UNIVERSE=U08` they retain the new subject’s per-course screenshots, the original Arithmetic comparison, global views and failure evidence. Change the code to the subject under review. Unknown codes fail. All routes, viewport checks, control changes, media actions and save comparisons still run. The journals and metrics include the full roster. Keep the default for a global visual revision.

## Parallel replay

For long catalogs, run `qa/stem/world-journey.cjs` in separate profiles with `STEM_JOURNEY_SHARD=1/3`, `2/3` and `3/3` for each engine. Each partition contains whole planets and performs its own export, restoration and earlier save checks. Default `1/1` runs the complete roster as before. Pass the three `journey.json` paths from the same frozen tree and engine to `node qa/stem/combine-journeys.cjs`. It requires every planet exactly once, a complete set of routes, successful research exports and no reported errors. Report these timings separately from a single-profile sequential run.
