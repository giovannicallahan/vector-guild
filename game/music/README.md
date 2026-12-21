# Add local tracks to MathCosmos

The ten built-in songs use Web Audio and play with no downloads. Add your own MP3s to the same radio by bundling them with the app.

1. Put each MP3 beside this file in `game/music/`. Use short file names with letters, digits, hyphens and underscores. Begin with a letter or digit. Keep the case identical in the file name and the track list.
2. Edit `game/music/tracks.js`. Replace its empty list with your own entries. For example, if your files are `quiet-orbit.mp3` and `piano_02.mp3`, use the following list.

```js
window.MCMusic = [
  { name: 'Quiet Orbit', file: 'quiet-orbit.mp3' },
  { name: 'Piano Study', file: 'piano_02.mp3' }
];
```

3. From the repository root, run `node tools/build-sw.js` to refresh the web app's offline cache list. Then run `node qa/radio.test.js`. Rebuild the APK to include the songs on Android. The website needs the updated game files too.
4. Open the radio and tap the current song title to choose a track. New songs follow the ten built-in tracks. Try a song with the device offline after the update has loaded.

Keep files small. Every song adds to the app and offline cache size. Use music you can distribute with the game. A public release makes bundled files public.

The player accepts local file names only. It skips duplicate names for the same file, ignores invalid paths and returns to the first built-in song if a track cannot play. To remove a song, remove its entry and file, then refresh the cache list and rebuild.
