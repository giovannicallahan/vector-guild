# Lesson films

Each film runs for 16 seconds. The four passages in `game/films/reels.js` start at 0, 4, 8 and 12 seconds. The game can display these cues as text independently of playback. The player uses ordinary local MP4 and WebP assets.

## Build

The offline tools need Python 3.9+, Node, a C++17 compiler and FFmpeg with libx264 and libwebp. On macOS the renderer uses Grand Central Dispatch. On Linux it uses OpenMP. Set `FFMPEG` or `CXX` to an executable path if needed. The decoder check also uses NumPy and Pillow with WebP support.

Run these commands from the repository root. The build replaces the selected movies with **silent** versions. Reapply any narration after rendering.

```sh
python3 tools/films/make.py orbit bridge
python3 -B tools/films/check.py orbit bridge
```

Omit IDs to process the whole catalog. Production uses 3 × 3 spatial samples per output pixel, 1280 × 720, 24 frames per second, H.264 High 3.1 with 4:2:0 chroma and a fast-start index. For a quick draft, pass `--samples 1` to the build. To check a release with narration, run `python3 -B tools/films/check.py --narrated`. This checks for exactly one AAC track per movie. The default check expects silent movies. Both decode all video frames, verify the file properties and duration, compare each poster against the corresponding frame, and write contact sheets under `build/living/films/` when checking the whole catalog.

## Edit

The renderer builds all meshes, lighting, skies and motion locally. It uses no network requests, external scene files or image textures. The time parameter of each scene is in seconds. Register a scene in `render.cpp`, add the matching lesson entry in `reels.js`, and select a representative poster time in `make.py`.

| Source | Scenes and tools |
| --- | --- |
| `stage.hpp`, `models.hpp` | Camera, depth buffer, shading, glow, curves and reusable parts |
| `space.hpp`, `planetarium.hpp` | Orbits, transits, spherical triangles, stellar pulses and daylight |
| `observatory.hpp` | Optical paths, molecule counts, qubit rotations and charged particles |
| `workshop.hpp`, `industry.hpp` | Mechanisms, printing, clipping and motion |
| `mathematics.hpp` | Vectors, distances, contours, solids of revolution and counting paths |
| `field.hpp` | Field observation, terrain, engineering and navigation |
| `tabletop.hpp` | Paper folds, disks, trays and dice |

The visuals use instructional scales. Orbital bodies are enlarged for visibility, time is compressed or slowed, and the water model tracks the conserved atom counts without attempting to simulate a reaction mechanism. The pegboard sends one ball through each of the 16 outcomes in a fixed order. A random sample of 16 would generally give different counts.
