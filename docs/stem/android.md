# Android System WebView · STEM verification

Exercise the first Chemistry → Solutions lesson on a clean Android 16 emulator. Preserve the 5.2 release candidate and every existing emulator, player save and external project checkout.

## Local fixture

The tooling is in `CosmosSTEM/android-check` beside the checkout. It uses the installed Android SDK and JDK, a separate debug identity `com.vectorguild.stemcheck` without network permissions or backup, and one dedicated headless, muted arm64 AVD named `MiraStemS36A` at `emulator-5592`. Every command checks the serial and AVD name. The fixture compiles a copy of MainActivity with the entry URI set to `file:///android_asset/game/learn.html#lesson/chemistry.solutions.dilution`. A test-only console probe measures layout, playback, navigation, frame scheduling and observable action counts. It never writes notebook data or injects experiment actions. The driver sends touch and system input through the test emulator.

The APK includes the STEM page and its local supporting files, including the actual lesson reel and stills. A build manifest records byte checks against all bundled source assets. Existing unrelated movies, campaign content and signed production packages are outside this fixture. APK measurements apply to this fixture alone.

## Test design

1. Cold launch offline. Verify the unscored prediction appears before measurements and that Three.js stays unloaded.
2. Play the lesson. Check cue changes, captions, pausing, background behavior, replay and equivalent stills. Track decoder reports separately from screen frame callbacks.
3. Predict dye loss without scoring. Add water, pin and restart the app. Read the pinned 200 mL mixture and 12 dye units. Compare diagram and accessible readings. Check the 3D view, touch controls and rotation.
4. Drain half. Confirm the 100 mL remainder holds 6 units and retains the pinned concentration. Compare before and after the addition. Choose dye loss, follow the correction, then choose spreading.
5. Use help on the first transfer. Check that it grants no discovery. Complete the fresh pair without help. Check that the notebook and a subsequent cold launch show one star.
6. Report actual results and retained evidence separately from the plan. Screen callbacks measure scheduling on a software-emulated device. The 3D model renders on demand. Physical phone frame rates, speaker output and production upgrade behavior need dedicated hardware or release testing.
