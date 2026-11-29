# Bedside audit of 0.11.73

The supplied audit and its 26-file patch were reviewed against the exact `83ca90d`
source on GitHub. The patch passed `git apply --check`. The independently checked
baseline passed 198 mobile suites, 2,985 tests and five workflow tests. A successful
patch dry run establishes applicability only. The patch's reported test run was
not used as acceptance evidence.

| Finding or proposal | Decision and evidence |
| --- | --- |
| Negative allergy text can show red | Confirmed. Accept a complete, explicit negative after Persian and case normalization. Drug-only and food-only negatives stay neutral, and the original wording is visible. Blank values remain unknown. Mixed and uncertain entries keep the warning. |
| Relative time can round up | Confirmed. Show completed time units. A result collected 59 minutes and 40 seconds ago still shows 59 minutes, and future timestamps use the existing calendar-relative wording. |
| Workspace forms have no direct test file | True of the directory. Real-SQLite editor tests already cover raw-field recovery, failed reads, stale confirmations, revision conflicts and restore fences through screens that use the shared forms. Coverage extends beyond the directory. |
| Voice controls and deletion | Add native rate selection and seeking to the existing player. Handle seek and rewind failures. Saved attachment deletion already confirms. The old JSON-backed note draft path needed its own confirmation and a focused callback that acts on the file identity. Pause/resume capture was proposed in the report and is absent from the patch. |
| Startup warning and image-canvas suppression | The single warning cited is guarded by `__DEV__`. The scoped hook lint suppression records the gesture callback registration contract and is tested through image editing. |
| Repository size | 34 migration snapshots total 5,787,984 bytes. The 82 tracked files in `docs/` total 1,310,767 bytes. The APK contains neither historical docs nor migration snapshots. Keep the generated migration inputs and historical review witnesses. The audited tree already documents the .73 checkpoint. Lint and test success alone do not establish zero dead files. |
| SBAR export, personal lists and dot-phrases | Keep the existing local handoff and shift deck. The proposal sends names and clinical summaries to the Android share sheet, adds a second list with independent membership, and seeds potentially actionable clinical text and claims. These additions were excluded. |
| Android APK workflow | Its release job supplies no local signing properties. The signing plugin refuses to create a release without them. Keep the verified local signing workflow and existing hosted checks. There was no GitHub Release artifact in the audited baseline. |

0.11.74 has no new schema migration or dependencies.

## 0.11.74 build and device evidence

`npm run check` passed 3,015 mobile tests in 199 suites and five workflow
tests. The 24-hour, 40-patient synthetic shift passed. The Tehran time-zone
calendar and occasion reminder run passed 77 tests, and migration generation
produced no diff. An earlier concurrent-build run hit the Today test's timeout.
It passed with the full suite after Gradle finished.

The locally signed owner APK is arm64-v8a, version code 90, 53,596,455 bytes.
SHA-256 `41ddcad0f5b448fa6658d21d60d2be1876164ef6c5517d688162127797f9001d`.
The isolated arm64 QA package has the same signer and Hermes bundle
(`22a0798e0c6f7dbfa43801275634fc858c352240537677702fdfff81325775ca`).
The native libraries and both package identities were checked.

On a Galaxy A52s running Android 14, the in-place synthetic QA upgrade from .71
preserved the database bytes before startup and loaded the 39-member active
census after migration. The owner installation stayed on .11.2.

- The patient workspace displayed the three synthetic allergy entries and the
  completed-hour label. Switching between ABG and VBG kept their chart groups
  distinct.
- Exact autosaved note text survived force-stop without publishing a note.
- The native player sought to the midpoint, changed among the three speed
  settings, and paused. At 2× it advanced six media seconds during about
  3.4 seconds of playback. The AAC source matched its original bytes.
- Result receipt survived force-stop. Review and a recorded decision left the
  result open. Discharge reduced the census from 39 to 38, kept the patient
  task reachable, and kept the decided result open. The separate closure
  persisted its outcome and retained the original admission association.
