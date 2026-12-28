# Field study deep links

On worker `37124fc07b66` a WebKit atlas run completed all 21 traversals and searches but stalled on `/#field-planet/U04-P01`. The page stayed blank after six seconds. The original record is `../evidence/field-atlas-webkit-320-We7GtP/report.json`.

The isolated test tracks committed documents, request failures, local server receipts, page epochs and final content. The first 30 reused and 30 fresh-tab visits passed under request interception. Longer runs reproduced two stalls at entries 33 and 72 and a third at 42 even after waiting for load and fonts. In all three, the entry scripts returned HTTP 200 and WebKit issued a request for `/learn.html`. The local server never received that request. Two follow-up hash changes remained in the blank document. See `field-entry-webkit-routed-0pzKmj` and `field-entry-webkit-settled-0y9WP0` under `../evidence/`.

With native local requests, 125 consecutive WebKit entries passed in `field-entry-webkit-native-wmC8E0`. The evidence points to the request interception path in this setup. WebKit QA now uses a rejecting proxy on loopback, bypassing only 127.0.0.1 and flagging any unexpected origin. No game routing or wait threshold changed. Media cancellations also appeared on successful transitions. Their document epochs placed them in the old M19 player as it was being left.

## Verification on worker 1803762f79d8

Each browser passed 30 successive direct entries in one tab and 30 in newly opened tabs within a fresh QA profile. Each atlas run passed 21 traversals, 21 searches and 14 deep links, including unavailable locations. It checked 1,706 controls and found no layout violations, preview writes or external requests.

| Browser | Direct entries under `../evidence/` | Atlas under `../evidence/` |
| --- | --- | --- |
| WebKit | `field-entry-webkit-native-tFdbJQ` | `field-atlas-webkit-320-yym8h4` |
| Chrome | `field-entry-chromium-routed-AJicW0` | `field-atlas-chromium-320-MCQq6c` |

Run `node qa/stem/field-entry.cjs` and `node qa/stem/field-atlas.cjs` with `PLAYWRIGHT_PATH` set to an existing local installation. Set `STEM_ENGINE=webkit` or `STEM_ENGINE=chromium`. For an extended single-tab run use `FIELD_ENTRY_LANE=reused FIELD_ENTRY_COUNT=125`. The optional WebKit `FIELD_ENTRY_MODE=routed` flag re-enables the intermittent diagnostic condition. These are headless engine tests with service workers blocked. They do not measure physical Safari or offline startup.
