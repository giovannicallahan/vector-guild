# Add local tracks to MathCosmos

MathCosmos 4.8.0 includes ten Web Audio arrangements and three original instrumentals created for the game in Google Flow Music with Lyria 4. The Android app bundles all thirteen. The web app stores them for offline use when its cache finishes loading.

| Recording | Style |
| --- | --- |
| Light Between Galaxies | Classical |
| Midnight Telemetry | Lo-fi |
| Celesta Drift | Classical |

## Add a recording

1. Put each MP3 beside this file in `game/music/`. Use short file names with letters, digits, hyphens and underscores. Begin with a letter or digit. Keep the case identical in the file name and the track list.
2. Edit `game/music/tracks.js`. Append your entries to the existing array. Keep the current order so returning players retain their track numbers. These are two example entries.

```js
{ name: 'Quiet Orbit', file: 'quiet-orbit.mp3', style: 'Lo-fi' },
{ name: 'Piano Study', file: 'piano_02.mp3', style: 'Classical' }
```

3. From the repository root, run `node tools/build-sw.js` to refresh the web app's offline cache list. Then run `node qa/radio.test.js`. Rebuild the APK to include the songs on Android. The website needs the updated game files too.
4. Tap the gear and use the track selector to choose a track. New songs follow the ten built-in tracks. Try a song with the device offline after the update has loaded.

Keep files small. Every song adds to the app and offline cache size. Use music you can distribute with the game. A public release makes bundled files public.

The player accepts local file names only. It skips duplicate names for the same file, ignores invalid paths and returns to the first built-in song if a track cannot play. To remove a song, remove its entry and file, then refresh the cache list and rebuild.
