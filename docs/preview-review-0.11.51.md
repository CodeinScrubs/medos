# Independent review of the 0.11.51 Preview proposal

The supplied patch checks cleanly against its stated baseline `2dcd60b`
(.50). The comparison branch was `d8e8ba8` (.72). Its 120 paths include three
generated migration snapshots at numbers already occupied in `main`. Those
numbers represent different schema changes. A dry application to `main` fails.
This review used the source and the one-page guide. The Preview binary and its
test logs were absent from the supplied files.

| Proposal | Checked against `main` and decision |
| --- | --- |
| Bedside snapshot and direct timeline links | Current overview already shows vitals, labs, orders and the latest note. The timeline opens original records and keeps paging bounded. The lab owner mismatch is already guarded across linked reads, including the summary and timeline. |
| Consult times and date-only admissions | .72 collapsed request and response to a single event and displayed the assumed admission time. .73 shows separate recorded events and removes the clock from date-only cards and accessibility labels. An unsent consult appears as a registration. Elapsed admission duration still uses the established fallback. |
| Jalali validation | Current tests already compare 4,824 month boundaries against ICU. .73 fixes the 30/90-day month shortcuts and abbreviated years across century boundaries. |
| Order and personal form recovery | `main` already has durable raw drafts for orders and personal forms, plus ownership and revision checks. Its models and recovery contracts supersede the proposed parallel draft stores. |
| Clinical trash | `main` already includes clinical restore for labs, imaging, vitals, orders, consults, diagnoses, encounters and follow-ups, with attachment recovery handled by its own ownership rules. Verify recovery by type rather than treating the Preview's count as coverage. |
| Voice clips | The patch adds new edit documents and Media3 clip playback by rewriting pinned Expo Audio source at prebuild. `main` has recording, playback and durable stopped recordings. Reversible clip editing remains open. It needs owned native code and validation of playback/cuts, interruptions, original bytes and archive contents. |
| Scheduled backup | `main` checks backup on startup and foreground. The patch adds a deferrable worker, changes a pinned dependency's network constraint and relies on process-local admission. A background implementation needs restart-safe ownership and confirmed delivery through the actual Android folder provider. |
| Archive compatibility | Shared-column import in .72 could silently drop Preview-only voice and draft data because it compared only migration count and required core columns. .73 rejects unknown tables/columns before media placement. Canonical older archives still restore with defaults for fields they predate. |
| Preview APK and reported checks | Separate package and shortcut schemes are present in the patch. The binary identity, signature, 2,318 mobile checks and nine workflow checks are claims of that build and were not reproduced here. Synthetic software tests cannot confirm phone call behavior or periodic worker delivery. |

The headless worker proposal changes the platform dependency and backup execution
path. See [Expo's Android timing and lifecycle contract](https://docs.expo.dev/versions/v57.0.0/sdk/background-task/#when-are-background-tasks-run).

## MedOS 0.11.73 acceptance

- `npm run check` passed 2,985 app tests in 198 suites and five workflow tests.
  The focused suites passed in `Asia/Tehran` and `America/St_Johns`.
- Signed owner APK `dist/MedOS-0.11.73.apk`, version code 89, arm64-v8a,
  53,591,731 bytes. SHA-256 `521cf5be2e82b2196fc2a68fd872fa2fca7e6fc5345d71b585c91ca23590cb44`.
- APK package identities, version codes, essential native libraries and
  the established signing certificate were checked. The owner APK and isolated
  x86_64 QA APK share Hermes SHA-256
  `843b977c2884b0f711aa05d63495bd1f2901900d3a95673322742f38cd5c461a`.
- On Android 16, the two consult entries displayed their separate clocks.
  The date-only admission displayed its day without a clock, including in the
  accessibility label.
- The native picker opened two independently encrypted synthetic archives.
  The divergent schema was rejected after authentication. A pre-existing
  patient label and media bytes stayed intact. The older canonical archive
  restored successfully with its patient data and media bytes. Neither archive
  came from the supplied Preview binary.
- The emulator had an Android System UI warm-up ANR and recovered through
  Wait. The checked crash buffer had no MedOS QA fatal entry.
- No physical A52s was present. The signed APK is a local sideload artifact.
