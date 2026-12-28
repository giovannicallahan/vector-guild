# Mira voice routing

## Provenance and playback

The pre-Atlas tree at `c9dcb2a`, the reported `76e8353` build and the restoration checkout share the welcome clip (Git blob `b8366c85f6efb813ce722d217d33e61c94181a78`), the bridge script (`f7d494cbd1981317ac94c37708c01a469159e7b2`) and the legacy voice tree (`7a26e2ee9f4fd72fc96bc83f7444c9c803e4c43f`). The welcome SHA-256 is `eac5c57494542d304475a87ab2a189251943fd493583eafcb29af970938ef4d9`. The visual and listening decisions remain with the reviewer.

The earlier `welcome.js` called `speak()` on load failure, timeout or autoplay rejection. The earlier `mira-briefing.js` called `device()` for missing or failed recordings. Both paths could invoke Android or browser speech, and Android's host selected and modified a device voice to sound like Mira. Separately, [the original Statistics production log](stat-films.md) records macOS Samantha as the source embedded in the Statistics MP4s. The player previously used that track unchanged. No failed fetch or device substitution was needed to hear it.

| Inventory group | Spoken cues | Transcript and playback source |
| --- | ---: | --- |
| Welcome | 1 | `welcome.js` and `orbit/mira-welcome.mp4`, beginning at 2.8 s after the old title |
| Campaign lessons | 788 | `Outpost.narration(q)`, `voice/index.js`, pack manifest, AAC files and `voice/mira-frames.js` |
| Short voyages | 786 | `voice/voyage-frames.js` and `voice/voyages/<realm>/<id>.m4a` shared across stages |
| Original films | 128 | 32 original reels × 4 timed captions in `films/reels.js`, including archived content |
| Dilution | 4 | `films/dilution.js` and the replaced embedded AAC |
| Statistics films | 420 | 105 city reels × 4 timed captions in `films/statistics/reels.js` with new embedded audio |
| Frequency hint and success | 2 | `stem/observatory-sound.js` and matching standalone AAC recordings |

The full local map of 2,129 cues is in `../evidence/voice-routing-inventory-L6mvDV/cues.json`. Each record includes transcript, path, source, file hash and offline policy. New film entries include spoken variants, including notation, and timing where available. The original 1,574 briefing files ship with Android and remain dependent on the browser cache on the web. The welcome, films and new feedback are bundled for web offline use. Practice with no dedicated voice performance, blind challenges, ordinary hints, reviews, results and other completion messages stay text-only unless separately recorded. Only an explicitly selected local device reader may speak a transcript using a system voice.

## Runtime

- `MCNarration` gives playback to one owner. Each player claims before starting and releases on stop, navigation or disposal. A late event cannot release a newer owner. The original music ducking hook remains in use.
- The legacy voice preference governs automatic speech. The explicit Hear Mira control can request a single recording. A failed clip retains its transcript, with a retry control. A blocked play request offers Hear Mira. The device reader is a separate action in the transcript, uses an installed local voice and stops on another cue or page exit. The host no longer scores voices by gender or adjusts pitch.
- The new film player checks the local list of converted recordings. An earlier service worker can otherwise serve an older MP4 beside a newly loaded script. While a worker controls the document, the player checks the actual response against its expected SHA-256 once per controller, before enabling audio. A missing match keeps the picture and captions available with an explanation and retry. Failed requests are bounded and cancelled on disposal.
- The mixed-page defect was reproduced with an original worker in `../evidence/restore-offline-chromium-1y6lDw`. See [the upgrade report](restore-offline.md).

## Verification

`node qa/stem/voice-routing-inventory.js --inventory --require-all` compares game files with the browser map. When the local production ledger is available the check also compares all 106 source hashes with the original candidate, validates the four caption records per film and decodes both feedback files against the checked WAVs. Normalized sample correlations were 0.99979 for the hint and 0.99992 for success. Set `FFMPEG` to an installed binary for that step. The local production command `node qa/stem/voice-routing-inventory.js --sync` regenerates the map after verified remuxing. Rebuild the offline index afterwards. A matching recording lineage or high sample correlation does not certify the voice, intonation, pacing or mix by ear.

Use `qa/stem/voice-routing.cjs` with local Playwright, once per engine. The earlier scripts served with `STEM_VOICE_BASELINE=76e8353` reproduced two unintended Android calls and one unintended browser call in each fixture. Evidence is in `../evidence/voice-routing-chromium-WRLxiQ` and `../evidence/voice-routing-webkit-e4EgYv`. Current Chromium and WebKit runs each passed 25 checks in `../evidence/voice-routing-chromium-1xpn4V` and `../evidence/voice-routing-webkit-7Wownu`. The tests use synthetic speech counters, real film playback, failed campaign and voyage AAC loads followed by successful retries, and twenty rapid handoffs. They do not speak through a real speech engine.

The bridge, briefing, motion, voyage voice, observatory, voice-lines and offline range suites passed. The Android host compiled against SDK 37 in `../evidence/voice-routing-android-xfu5Bh`, with a deprecation note. Desktop browser emulation and a Java compile do not verify physical Android or iPhone playback.
