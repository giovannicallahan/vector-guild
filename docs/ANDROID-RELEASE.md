# Android releases on GitHub

Use [Mira’s Cosmos Android release](https://github.com/giovannicallahan/vector-guild/actions/workflows/android-release.yml) from the main branch. The workflow runs only on manual dispatch. It accepts an existing version tag such as `v5.0.0` whose commit is in the history of the selected main commit.

## Run a release

1. Check the tag, the version name and the increasing Android version code. Review the source changes and wait for the full **Checks** run to pass on that exact commit. The workflow stops if it has not. Tag a commit that was itself pushed as the head of main, because only those get a run. Confirm it before publishing the website too: `node tools/release-ready.js <full commit>`.
2. Select **Run workflow**, choose **main**, enter the exact tag and choose a mode.

| Mode | Result |
| --- | --- |
| `check` | Build and validate an unsigned APK. No signing credentials or release writes. |
| `sign` | After owner approval, create a signed APK and its SHA-256 checksum as a run artifact. |
| `draft` | After owner approval, sign the APK and prepare a new GitHub release draft. Existing releases stay intact. |

3. For signing, open the run and review its tag, source commit and unsigned APK digest in the build job summary. Check the workflow revision on main as well. Approve the **mathcosmos-release** deployment only if those match the intended release. If main or the tag moves, start a new run.
4. Test the signed APK as an update over the previous public release. Check the version in Android App info, confirm that progress and stardust were retained, and test a mission on a phone or emulator. Verify the checksum with `shasum -a 256 -c SHA256SUMS.txt` in the artifact folder.
5. For a draft, edit the generated notes and publish after testing. Check the public download against the checksum, then update the Android link on the website. The workflow leaves the website and the local archive alone.

Signed artifacts are kept for seven days and unsigned ones for one day. People with read access to this public repository may download workflow artifacts while they are retained. Use this workflow only for builds intended for distribution.

## Signing controls

The GitHub environment `mathcosmos-release` must restrict deployments to the **main branch** and require review by the owner. Allow the owner to approve a run they started. Keep signing credentials only in this environment. Use `MATHCOSMOS_KEYSTORE_B64` for the base64-encoded single-key PKCS#12 store and `MATHCOSMOS_SIGNING_PASSWORD` for its password. Never commit either value, paste it into a workflow input, or include it in a log.

The Ubuntu 24.04 build job exports the tag and packages the original synchronized audio without access to signing secrets. The separate signing runner has read access only. It verifies the unsigned digest, commit, package and version, signs using a temporary in-memory file, and checks the production certificate. It does not check out the project or execute the tagged scripts. The draft job has release write permission and no access to the signing environment.

Before approving a run, review changes to **all** workflows that use this environment. Keep an independent private backup of the original key. GitHub Actions secrets do not provide a way to recover the signing key for local use.
