# Statistics research globe

The globe represents fictional regions of Mira’s research network. Position, elevation, climate and area have no statistical meaning. The topography, coastline and settlement artwork are generated locally from a constant seed. The country directory remains available independently of the globe.

Choose a country by tapping its number. Use the country menu for a short optional flight toward its cities. Zoom in with +, pinch or a focused mouse wheel. Press Home for the starting view, or ◎ to fit the nearest country into the world view. Arrow keys rotate the focused globe. The zoomed view shows numbered cities and a capital star. The city key opens direct links when labels are crowded. A lock marks a gate, a check indicates completion and restored sites light up. Choosing a locked site requests its requirements from the host.

## Integration

Load `stem/statistics/globe.css`, `models/engine.js` and `genesis/experiments/statistics-globe.js`. Call `StatisticsGlobe.mount(container, options)` once per host. Call the returned synchronous disposer on each route exit, including while the renderer loads. Supply the following options.

- `countries` is the atlas array keyed by two-digit IDs. Countries and cities take `open` and `completed`. Capitals accept a name or descriptor. Pass `capitalOpen` for an explicit gate. Otherwise, an open country with every city completed qualifies.
- `selected` supplies the initial country. A valid `camera` restores longitude and latitude in degrees and a zoom from 1 to 5. Restoring and resizing do not emit saves.
- `onCamera({lon,lat,zoom})` runs at the end of a gesture or flight and immediately before activation. `onSelect(countryId, cityId)` receives null for a country, the city slug for a city or `capital` for the assessment. The host owns navigation, eligibility, persistence and evidence.
- The atlas supplies country prerequisites. The Institute displays its fourteen incoming routes when selected so that they do not obscure the core. Country 13 states the additional Country 12 gate for MCMC. Routes end at the visible horizon.

## Model and interaction decisions

The [Blender mesh primitives guide](https://docs.blender.org/manual/en/latest/modeling/meshes/primitives.html) describes the tradeoff between uniform subdivision and latitude rings. The latter keep UV coordinates aligned with our equirectangular relief atlas. The indexed mesh uses 256 longitude strips and 128 latitude bands with triangular caps. Vertex heights are sampled from the same field as the hillshade. Matching normals at the duplicate seam avoids a lighting line, following the [Three.js custom geometry guide](https://threejs.org/manual/pages/custom-buffergeometry.html).

Adaptive placement follows [Esri's label priority approach](https://pro.arcgis.com/en/pro-app/3.3/help/mapping/text/prioritize-labels.htm). The closest region and capital get first choice, then other visible sites try four label positions. Marker buttons keep their 44 px targets. The compact city key and country selector also implement the non-drag alternatives described by [WCAG 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html). The flight is interruptible. Reduced motion sets the camera immediately.

WebGL renders only on demand. The software fallback uses the same color atlas and an inverse orthographic projection. It preserves interaction and lighting, but has no raised silhouette. The shared relief cache retains about 4.5 MiB. Each live globe creates its own display texture and releases its renderer, mesh, textures, callbacks and observers on disposal.

## Isolated verification

Set `PLAYWRIGHT_PATH` to a compatible local module, then run the following from the source checkout.

```sh
node qa/stem/globe.cjs
STEM_ENGINE=webkit node qa/stem/globe.cjs
STEM_SOFTWARE=1 node qa/stem/globe.cjs
```

The local harness uses atlas entries with simulated completion on a disposable origin. It checks 15 country views, every city and capital at desktop size, restoration, activation order, loss of the WebGL context, instant and animated travel, the city key, touch and keyboard actions, narrow screens, delayed mount cancellation and no storage writes. Browser results in the sibling evidence folder are `globe-chromium-yYvWH3` (29 states), `globe-webkit-nW9iRd` (29 states) and `globe-chromium-software-PRwqZO` (28 states). Each contains screenshots and a report. These are component tests in Chrome and Playwright WebKit. The runs do not establish hardware Android or Safari performance.
