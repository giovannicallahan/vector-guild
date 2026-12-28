# Legacy save verification

## Using History

History → Earlier game backups exports or restores 5.2 progress. Keep both learning notebooks through their own export controls. This panel leaves the original 1.x source alone. There is no automatic conversion of old mission awards into Statistics credit.

| Input | Restore effect | What is preserved |
| --- | --- | --- |
| 5.2 map | The original VGSave reader imports all realms, seed and collection | Expedition slots and note, both notebooks |
| Standalone expedition | The original Checkpoint reader imports one record into its alternating slots | Map, expedition note, both notebooks |
| Combined 5.2 file | VGSave imports the map and its validated expedition section | Both notebooks |
| Undo last restore | Reinstates the exact affected strings and the absence of previously missing keys | Every unrelated key |

A standalone checkpoint file contains only the newest usable record. An import has a new writer ID and sequence. A combined 5.2 export can carry both raw slots and their note. The History panel never creates an empty map to export an expedition. An archived checkpoint does not bring back Voyager.

Before accepting a restore, look at the scope in the confirmation. Save the current recovery copy separately if needed. One recovery entry is kept on this browser origin under `mira-stem-legacy-recovery-v1`. A new confirmed change, including Undo, first writes and verifies a copy of the affected records. An identical repeat of an original 5.2 export leaves the previous copy in place. A refused write, malformed import or damaged checkpoint never authorizes a partial replacement. If storage becomes unavailable mid-operation and automatic rollback cannot complete, reopen History and use Undo once storage works. If another tab changed progress, inspect the current save and the recovery copy before attempting another restore. Local browser storage cannot guarantee an atomic transaction across multiple keys.

The application accepts 5.2 JSON files up to 16 MiB on this path. It checks map/slice shape, allowed expedition keys, checkpoint checksum, planet, generator version and consistency of the newest record before prompting. Each original reader then performs its own checks. A newer or unreadable existing save may require recovery outside this panel. The active Statistics and experiment journals stay separate. The classic 5.2 import dialog retains its own behavior, including reporting a partial result if it can restore only the map.

## Reproduction

The suite requires a checkout containing the original 5.2 commit `c9dcb2ad954384b2f1352e06f4ff9ccb997a5b5f` for read-only `git show`. It runs the original game readers against isolated in-memory fixtures before exercising the current reader and shell. Prior collection settlement is run twice in the original environment to distinguish earned achievements from duplicate payment.

```sh
node qa/stem/migration.test.js
PLAYWRIGHT_PATH=/path/to/playwright node qa/stem/migration.cjs
STEM_ENGINE=webkit PLAYWRIGHT_PATH=/path/to/compatible/playwright-core node qa/stem/migration.cjs
```

The browser test uses an isolated temporary profile, a new loopback origin per fixture, local navigation, intercepted export payloads and synthetic player data. It blocks external HTTP requests and service workers. It retains the disposable profile outside the checkout and prints its location. Set `STEM_PANEL_ONLY=1` to run just the History cases. The native save bridge is simulated in JavaScript. The system file chooser, activity restart, installed APK, hardware and actual Safari remain separate device checks.

## Results

- The Node drill passed seven synthetic profiles. These cover fresh, partial, completed Kitchen Math, trapped Festival, live Eclipse, expedition-only and combined progress. It verified interrupted 1.x migration, repeated restores through 5.2, exact map and combined rollback, checkpoint equivalence, quota errors, torn writes, stale Statistics tabs and preservation of in-progress labs and camera settings.
- Headless Chrome and WebKit each passed 67 checked shell states at a 390 × 844 touch viewport. Tests verified Continue, direct links, review, search, retired routes, live trail handling, archived rewards, no free Statistics credit and repeated notebook and classic imports.
- Live History tests verified cancellation, wrong-world and corrupt inputs, rejected extra storage keys, browser Blob and Android bridge contents, missing-key restoration, reload then Undo, no duplicate write for repeated imports, status focus, failed recovery-copy creation, interrupted map and checkpoint writes, and preservation of a competing valid checkpoint.
