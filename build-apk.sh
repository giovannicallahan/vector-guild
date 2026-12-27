#!/usr/bin/env bash
# Direct APK build without Gradle (docs/INSTALL.md). Checked 2026-12-19 with build-tools 37.0.0 and JDK 25:
# build-tools still ships aapt (v1), and javac targets Java 8 with an "obsolete" warning only.
set -euo pipefail
cd "$(dirname "$0")"
: "${ANDROID_PLATFORM_JAR:?Set ANDROID_PLATFORM_JAR to the SDK platform android.jar}"
: "${ANDROID_BUILD_TOOLS:?Set ANDROID_BUILD_TOOLS to the SDK build-tools directory}"
: "${SIGNING_KEYSTORE:?Set SIGNING_KEYSTORE to a keystore for signing}"
: "${SIGNING_PASSWORD:?Set SIGNING_PASSWORD to the keystore password}"
: "${SIGNING_ALIAS:?Set SIGNING_ALIAS to the key alias}"
for tool in aapt d8 zipalign apksigner; do
  [ -x "$ANDROID_BUILD_TOOLS/$tool" ] || { echo "build-apk.sh: $ANDROID_BUILD_TOOLS/$tool not found (install an SDK build-tools that has it)" >&2; exit 1; }
done
JAVAC="${JAVAC:-$(command -v javac || true)}"
[ -n "$JAVAC" ] || { echo "build-apk.sh: javac not found (install a JDK, or set JAVAC)" >&2; exit 1; }
build=build-direct
rm -rf "$build"
mkdir -p "$build/assets/game" "$build/classes" "$build/dex"
cp -R game/. "$build/assets/game/"
# Dev-only pages never ship (the same list as EXCLUDE in tools/build-sw.js and syncGame in app/build.gradle).
rm -f "$build/assets/game/home-preview.html" "$build/assets/game/collection/preview.html" "$build/assets/game/genesis/preview/index.html" "$build/assets/game/genesis/preview/landmarks.js" "$build/assets/game/genesis/preview/preview.css" "$build/assets/game/genesis/preview/preview.js" "$build/assets/game/genesis/starlight-preview.html"
# Keep the exact AAC files used for lip sync. VOICE_COMPACT=1 opts into a smaller dev build.
if [ "${VOICE_COMPACT:-0}" != "0" ]; then tools/voice/compact.sh "$build/assets/game/voice"; fi
"$ANDROID_BUILD_TOOLS/aapt" package -f -M app/src/main/AndroidManifest.xml -S app/src/main/res -A "$build/assets" -I "$ANDROID_PLATFORM_JAR" -F "$build/unsigned.apk"
"$JAVAC" -source 8 -target 8 -Xlint:-options -classpath "$ANDROID_PLATFORM_JAR" -d "$build/classes" app/src/main/java/com/vectorguild/app/MainActivity.java
"$ANDROID_BUILD_TOOLS/d8" --min-api 23 --lib "$ANDROID_PLATFORM_JAR" --output "$build/dex" $(find "$build/classes" -name '*.class')
(cd "$build/dex" && zip -q ../unsigned.apk classes.dex)
"$ANDROID_BUILD_TOOLS/zipalign" -f 4 "$build/unsigned.apk" "$build/aligned.apk"
"$ANDROID_BUILD_TOOLS/apksigner" sign --ks "$SIGNING_KEYSTORE" --ks-key-alias "$SIGNING_ALIAS" --ks-pass env:SIGNING_PASSWORD --key-pass env:SIGNING_PASSWORD --out "$build/MathCosmos.apk" "$build/aligned.apk"
"$ANDROID_BUILD_TOOLS/apksigner" verify --verbose "$build/MathCosmos.apk"
ls -lh "$build/MathCosmos.apk"
