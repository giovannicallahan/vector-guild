# Mira’s Cosmos soundtrack

The playlist has 26 recordings. *Fantastical Radiance* and *Whimsical Cascading Dance* join the 24 tracks made with Google Flow Music and Lyria 4 for MathCosmos. The website’s offline cache and new Android builds include the playlist. Launch, docking and other short effects use Web Audio.

| Destination | Recordings |
| --- | --- |
| Universe map | Light Between Galaxies, Midnight Telemetry, Celesta Drift, Velvet Transit, Fantastical Radiance, Whimsical Cascading Dance |
| Mathematics | Glass Orrery, Archimedes at Dawn, Euclid in Rain, Fibonacci Snow |
| Likelihood | Lucky Constellations, Starlight Roll, Monte Carlo at Midnight, Probability Café |
| Science | Red Giant Observatory, Asterism, Lagrange Lanterns, Stellar Nursery |
| Logic | Circuit Garden, Proof by Moonlight, Golden Thread, Recursive Lantern |
| Quantum | Ghosts of the Wave, Silver Superposition, Entangled Tides, Through Both Slits |

Open the gear to pause, skip, change the volume or choose any recording. **Follow universe** cycles through six tracks on the map and four in each universe. It rotates the opening track when you return. Choosing a song manually turns that option off so you can take a favorite to another universe. Mira’s voice lowers the music during a lesson. You can mute her independently.

## Maintaining the playlist

Keep each MP3 alongside this file. Use filenames beginning with a letter or digit, followed by letters, digits, hyphens or underscores and the `.mp3` extension. In `tracks.js`, each entry specifies a unique `name` and `file`, a `style`, and an optional `universe` key from `VGHacks.worlds`. Omit the key for the main map. Keep filenames stable to preserve playback positions across upgrades. Bundle only music you have permission to distribute.

After changing the playlist, run `node tools/build-sw.js` to refresh the web cache and `node qa/radio.test.js` to check the groups, saved settings and playback. Update the expected group counts in that test if the size of the soundtrack changes. Rebuild the APK and publish the same game files to the website.
