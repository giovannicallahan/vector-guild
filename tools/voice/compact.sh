#!/usr/bin/env bash
# Re-encodes Mira's clips for the Android app: HE-AAC (aach), mono, about 20 kbps, the way the phone copies were
# made. Speech stays clear and the clips are a little over half their size (game/voice is about 340 MB as stored).
#   Usage: tools/voice/compact.sh <folder>      e.g. build-direct/assets/game/voice (a build copy, never game/voice)
# Works in place on the folder it is given, so give it a copy; it refuses the repo's own game/voice. Each clip is
# replaced only when the new file is smaller and afinfo can read it. Needs macOS afconvert; without it nothing
# changes and it says so (exit 0). VOICE_BITRATE (default 20000) and VOICE_JOBS (default: CPU count) tune it.
set -euo pipefail
dir="${1:?Usage: tools/voice/compact.sh <folder of .m4a clips>}"
[ -d "$dir" ] || { echo "compact.sh: no folder $dir" >&2; exit 1; }
here="$(cd "$dir" && pwd -P)"
repo_voice="$(cd "$(dirname "$0")/../../game" 2>/dev/null && pwd -P)/voice"
case "$here/" in "$repo_voice"/*) echo "compact.sh: refusing to change the repo's own game/voice; give it a build copy" >&2; exit 1;; esac
if ! command -v afconvert >/dev/null 2>&1; then
  echo "compact.sh: afconvert not found (macOS only); clips are left as they are"
  exit 0
fi
bitrate="${VOICE_BITRATE:-20000}"
jobs="${VOICE_JOBS:-$(sysctl -n hw.ncpu 2>/dev/null || echo 4)}"
before=$(du -sk "$here" | cut -f1)
export bitrate
find "$here" -type f -name '*.m4a' ! -name '*.compact.m4a' -print0 | xargs -0 -P "$jobs" -n 1 bash -c '
  f="$1"; tmp="${f%.m4a}.compact.m4a"
  if afconvert -f m4af -d aach -c 1 -b "$bitrate" "$f" "$tmp" 2>/dev/null && afinfo "$tmp" >/dev/null 2>&1 \
     && [ "$(stat -f %z "$tmp")" -lt "$(stat -f %z "$f")" ]; then mv -f "$tmp" "$f"; else rm -f "$tmp"; fi
' _
after=$(du -sk "$here" | cut -f1)
echo "compact.sh: voice clips $((before / 1024)) MB -> $((after / 1024)) MB"
