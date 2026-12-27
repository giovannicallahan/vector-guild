#!/usr/bin/env bash
# Run from the root of a clean tag checkout in the job without signing credentials.
# Usage: bash tools/build-unsigned-release.sh "$RUNNER_TEMP/unsigned.apk"
# Keep packaging and compilation in sync with build-apk.sh through zipalign.
set -euo pipefail

fail() { echo "build-unsigned-release.sh: $*" >&2; exit 1; }
[[ $# == 1 && $1 == *.apk ]] || fail 'expected a new output path ending in .apk'
[[ -f app/src/main/AndroidManifest.xml && -d game ]] || fail 'run from the source checkout root'
out_dir="$(cd -P -- "$(dirname -- "$1")" && pwd -P)"
out="$out_dir/$(basename -- "$1")"
case "$out/" in "$(pwd -P)/"*) fail 'choose an output path outside the source checkout' ;; esac
[[ ! -e "$out" && ! -L "$out" ]] || fail "output already exists: $out"

: "${ANDROID_PLATFORM_JAR:?Set ANDROID_PLATFORM_JAR to the SDK platform android.jar}"
: "${ANDROID_BUILD_TOOLS:?Set ANDROID_BUILD_TOOLS to the SDK build-tools directory}"
for tool in aapt d8 zipalign; do
  [[ -x "$ANDROID_BUILD_TOOLS/$tool" ]] || fail "missing $ANDROID_BUILD_TOOLS/$tool"
done
JAVAC="${JAVAC:-$(command -v javac || true)}"
[[ -n "$JAVAC" ]] || fail 'javac not found'

build="$(mktemp -d "$out_dir/mathcosmos.XXXXXXXX")"
trap 'rm -rf "$build"' EXIT
mkdir -p "$build/assets/game" "$build/classes" "$build/dex"
cp -R game/. "$build/assets/game/"
rm -f "$build/assets/game/home-preview.html" "$build/assets/game/collection/preview.html" "$build/assets/game/genesis/preview/index.html" "$build/assets/game/genesis/preview/landmarks.js" "$build/assets/game/genesis/preview/preview.css" "$build/assets/game/genesis/preview/preview.js" "$build/assets/game/genesis/starlight-preview.html"
if [[ ${VOICE_COMPACT:-0} != 0 ]]; then
  bash tools/voice/compact.sh "$build/assets/game/voice"
fi

"$ANDROID_BUILD_TOOLS/aapt" package -f -M app/src/main/AndroidManifest.xml \
  -S app/src/main/res -A "$build/assets" -I "$ANDROID_PLATFORM_JAR" -F "$build/unsigned.apk"
"$JAVAC" -source 8 -target 8 -Xlint:-options -classpath "$ANDROID_PLATFORM_JAR" \
  -d "$build/classes" app/src/main/java/com/vectorguild/app/MainActivity.java
classes=()
while IFS= read -r -d '' file; do
  classes+=("$file")
done < <(find "$build/classes" -name '*.class' -print0)
"$ANDROID_BUILD_TOOLS/d8" --min-api 23 --lib "$ANDROID_PLATFORM_JAR" --output "$build/dex" "${classes[@]}"
(cd "$build/dex" && zip -q ../unsigned.apk classes.dex)
"$ANDROID_BUILD_TOOLS/zipalign" 4 "$build/unsigned.apk" "$build/aligned.apk"
"$ANDROID_BUILD_TOOLS/zipalign" -c 4 "$build/aligned.apk"
mv "$build/aligned.apk" "$out"
