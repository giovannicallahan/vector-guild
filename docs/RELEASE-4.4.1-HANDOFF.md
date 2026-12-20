# 4.4.1 Android release: hand-off

State on 2026-12-20: the code for 4.4.1 is finished, committed and tagged `v4.4.1` (`af54c8a`). The website serves 4.4.1. **No Android build of 4.4.1 exists yet.** The build stopped at the macOS Keychain prompt for the signing password, which only the owner can approve at the Mac.

## What is left

1. **Build and sign** from the tag, not from a working tree:
   - `git archive v4.4.1 | tar -x -C <empty folder>`, then `bash build-apk.sh` in that folder.
   - Needs `JAVA_HOME` (JDK 25), `ANDROID_PLATFORM_JAR` (platform android-37.0), `ANDROID_BUILD_TOOLS` (37.0.0) and `SIGNING_KEYSTORE`, `SIGNING_ALIAS`, `SIGNING_PASSWORD`.
   - Use the existing MathCosmos release key only. Never create a new key, never print the password, never commit the keystore. The owner approves the Keychain prompt.
   - Output: `build-direct/MathCosmos.apk` (about 360 MB), `versionCode 36`, `versionName 4.4.1`.
2. **Test on the emulator** (AVD `mathcosmos`, which has 2.11.4 installed): `adb install -r`, launch `com.vectorguild.app/.MainActivity`, confirm progress and stardust survive the upgrade, open Calculus 1, play the bench mission `q01b` on the dial, and open a challenge (`q05d`). Shut the emulator down afterwards.
3. **Publish** a GitHub release for tag `v4.4.1` named "MathCosmos 4.4.1" with two files, as in v4.3.0: `MathCosmos-4.4.1.apk` and `SHA256SUMS.txt`. Release notes are below. Ask the owner before signing and before uploading.
4. **Website**: in the `giovannicallahan.github.io` repo, point the Android download link in `build.py` from the v4.3.0 release to v4.4.1, run `/opt/anaconda3/bin/python3 build.py`, restore `experiment.html` with `git checkout` (the generator's copy differs from the committed page), commit, push.
5. Copy the APK to the owner's `Vector-Guild-Drive` folder as `MathCosmos-4.4.1.apk`.

## Checks already passed on `af54c8a`

All 54 `qa/*.test.js` files, `qa/harness.js --complete --complete-practice` for all 19 realms, `tools/build-sw.js --check`, `tools/voice-lines.js --check`. `qa/generators.js --strict` was not rerun (no generator changed). Browser check at phone size: bench mission, challenge card, practice-first button, daily review loading three realms.

## Not done

- No re-score after these fixes (the 4.4.0 score was 7 of 10).
- Not seen on a real phone.
- After a struggling solve the next mission's numbers are not made smaller; the player is sent to practice first instead.

## Release notes

## MathCosmos 4.4.1

Changes since 4.3.0 (4.4.0 was a web release; this is the first Android build of the 4.4 line).

**New in 4.4**
- **The problem comes first.** A mission opens on the problem; the lesson is one tap away.
- **Tune it.** After a solve, turn a dial until the model hits a goal for bonus stardust.
- **Typeset maths** with spoken forms for screen readers, new fonts, and 68 rewritten linear algebra lessons with re-recorded narration.
- **Safer saves.** A script that fails to load pauses saving, and the Android app backs up progress.

**New in 4.4.1**
- **Bench missions.** In every chapter one practice mission (134 in all) is played on the dial, not typed. The written problem is one tap away.
- **Challenges keep their method to themselves.** An unsolved challenge shows no concept name, briefing or picture that names the method.
- **Practice first after a struggle.** After two or more misses, the big button on the win card is the practice the game recommends.
- **Lighter daily review.** It loads at most three realms, not every realm you have played.
- **Spoken maths.** Bars round a letter are read as a set's size or a vector's magnitude where that is what they mean.
- Two linear algebra review drills no longer always have the same answer.

Install over an earlier MathCosmos: progress and stardust are kept. Signed with the MathCosmos release key.
