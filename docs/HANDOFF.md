# Handoff log

## 2026-12-21 — Bedside intake, patient pad and consult follow-through (0.11.77, code 93)

**Agent:** GPT-6 via Codex

- Active shift intake defaults to inpatient and suggests its ward. Only explicit
  publication creates the chart, episode and shift membership atomically. A blank
  admission date stays unknown. Infant age units are visible before typing.
  Keep Latin phone groups isolated in RTL. Backup controls stay under More.
- Migration 0035 adds a scratch flag and a nullable doctor on request drafts.
  The patient pad uses the existing inbox, compares the captured basis and files
  once as a note. Voice uses the same patient recorder and recovery path. Edit
  captions in Media. Audio samples are unchanged.
- Edit consults through workspace drafts. Specialty filters preserve repeat
  questions. Editing is separate from requesting or answering. Directory
  portraits are doctor attachments. Android picks one number at a time.
- The local Expo module also streams file checksums and requests target-size
  decoding for large photos on Android 9+. Keep the journal, the original
  retention policy and the portable path. Changing gallery visibility alone
  does not reclaim recovery bytes. Crop clamps the drag and shows the result.
- Focused tests passed after updating the navigation and modal stand-ins and
  asserting empty counts without empty cards. Covered competing pads, restored
  doctor selection, same-specialty edits, an unknown admission, oversized image
  input and a failed file check. Regeneration found no migration drift.
- Built and verified signed arm64 and isolated x86_64 APKs. Identical JS digests,
  expected ABI and debug flags, no READ_CONTACTS. See the 0.11.77 PR for the
  final full gate and emulator evidence. No physical phone was visible during
  this build. Validate the keyboard, picker, camera legibility, interrupted
  audio and storage pressure on the actual device. No claim of real shift safety.

---

## 2026-12-21 — Exercise the shipped decoder in Jest

**Agent:** GPT-6 via Codex

- The first full 0.11.76 run stopped before push. Nine suites imported
  the router but Jest did not transform its ESM decoder. Include just the
  upstream alias in the existing Babel allowlist. No mock or app change.
- All 55 tests from the nine suites now pass. The signed arm64 release
  and isolated QA builds have identical JS. The release map resolves
  query-string through the workspace adapter to the upstream ESM module
  and contains no copy of the old decoder.
- Physical 0.11.75 results below remain specific to code 91. See #59
  for final CI and code 92 device coverage.

---

## 2026-12-20 — Use the upstream fixed URI decoder in Android 0.11.76

**Agent:** GPT-6 via Codex

**Changed**
- Code 92 keeps Expo Router 57 and query-string 7. The 0.11.75 release
  source map included the [affected decoder](https://github.com/advisories/GHSA-qr28-fpjm-wq7f).
  query-string needs a callable CommonJS export. The fixed
  decode-uri-component 0.5.1 package is ESM.
- The private workspace in packages/uri-decoder exposes only the required
  0.2.x interface. Its build metadata identifies the adapter. All decoding
  goes through the exact upstream 0.5.1 npm alias in the lockfile. No
  patching installed files or copying vendor code. Remove this workspace
  and its workflow test when upgrading to a router without this dependency.
- No schema, medical logic or backup changes since code 91.

**Verified**
- The 0.11.75 display fixes passed focused tests. The device showed an
  acknowledged general note without scrolling and a cache-only backup
  warning in history. Reopened and published one recovered note. The
  installed release matched the signed APK and opened Shift and Backup.
- Local npm dependency resolution and the workflow test confirm that the
  router receives the upstream function. Persian text, plus, percent,
  spaces and multiple parameters round-trip. See #59 for the final commit's
  full test, Android bundle and physical acceptance results.

**Not verified**
- Offline Expo SDK checks and the online recommendation differ for the
  development runner. Keep the existing Jest 30 integration for now. The
  isolated Jest 29 comparison also timed out on a cold list test. Retest
  tooling separately. Keep #21 open for the remaining acceptance gates.

---

## 2026-12-20 — Verify the 0.11.75 ward upgrade on Android

**Agent:** GPT-6 via Codex

**Changed**
- Create the chart and shift slot together, or keep the draft. Recheck
  duplicates and the target shift. Keep closed slots out of intake and the
  live deck while retaining access to outstanding patient tasks.
- Migration 0034 adds nullable reported age, unit, observation day and lab
  limit provenance. Keep older estimates undated. Recheck new suggested
  limits on sample date edits. Only matching, present sheet photos can
  support a panel without values. The archive format is unchanged.
- Reject a discharge before admission or order start at input precision.
  Preserve date-only uncertainty and guard delayed navigation.
- On the phone the draft acknowledgment was below the visible note
  controls. Move it next to the writing area. Distinguish cache-only and
  unknown destinations from folder copies in backup history. No new
  header, persistence, or delivery acknowledgment behavior.
- Take 15 compatible updates from #56, isolating seven Expo pins. Keep
  Node types and ESLint major upgrades coordinated with the toolchain.

**Verified**
- Typecheck, ESLint, Expo version check and migration regeneration.
  The stronger time checks found fixtures using wall time for historical
  orders. Fixed the fixtures and verified the 26 history tests. See the
  integration PR for full check, bundle and CodeQL results.
- Signed arm64 code 91, matching JS bundle in release and isolated QA.
  Physical QA in-place upgrade from code 90 preserved every prior field
  across 12 synthetic tables. Integrity and foreign-key checks passed.
  Traversed 40 different active charts and wrapped with no new review
  marks. The two discharged members stayed hidden and the open task
  remained accessible. Selected ABG and VBG separately (3 and 2 of 6).
- On that candidate, a live discharge required a decision and retained an
  open task. A new admission changed the displayed ward and cleared the
  review mark, preserving the original slot. An acknowledged note survived
  force-stop, then published once with a matching history version. With no
  backup folder, the warning appeared and last delivery remained unset.
  See PR #59 for results after the two display changes.
- Force-stopped QA after draft acknowledgment. Reopened a 12-day estimate
  and saved exactly one new chart and slot, without fabricating an admission
  or DOB. No repeat offer in intake. No matching Android crash entries.

**Not verified**
- No guarantee for unacknowledged keystrokes, power loss, low storage,
  provider or key loss, a second-device restore, or clinical interpretation.
  See [remaining work](IMPLEMENTATION.md) and #21. Use the signed release
  for real work. QA contains synthetic records and is debuggable.

---

## 2026-12-14 — Use sample-day age for automatic lab ranges

**Agent:** GPT-6 via Codex

**Changed**
- Label whole-year age estimates. Automatic reference ranges now use a known
  birth date and the validated collection date, including on delayed paste.
  Recheck suggestions against the current patient when publishing.
- Track new automatic ranges in drafts only. Date edits preserve manually
  entered limits, previously published results and unmarked legacy ranges.

**Verified**
- 234 focused tests passed before integration with #53, including date
  changes, a birthday boundary, preserved manual ranges and a corrected
  birth date between draft save and publication. See CI for final checks.
- #52 and #53 have merged following hosted checks and Android JS exports.

**Not verified**
- No physical device or physician review. No clinical thresholds changed.
  Older drafts cannot distinguish suggested ranges from entered limits.
  Structured age estimates, gestational and corrected age remain open in #21.

---

## 2026-12-14 — Require review of the current discharge work

**Agent:** GPT-6 via Codex
**PR:** #52, part of #21

**Changed**
- Require a choice per active or held order, open task, unanswered consult and
  pending follow-up. Bind each choice to the reviewed data across reloads.
  Recheck it in the discharge transaction, then reconcile reminders after commit.
- Keep the draft on conflict. Preserve prior drafts without choices. A dated
  task can become a patient follow-up with the same deadline and priority.
  No schema or backup format change. Remove the temporary CI formatter step.

**Verified**
- Baseline main passed npm run check (3,031 mobile and five workflow tests).
  Five focused suites passed 126 tests including same-timestamp corrections,
  rapid selections, stale callbacks, saved choices and transaction rollback.
  See PR checks for integrated results.

**Not verified**
- No device, native notification delivery, real data or clinical acceptance.
  Home medications and discharge prescriptions still need separate review.
  The timeline in #51 passed CI and merged. Other open items remain in #21.

---

## 2026-12-13 — Expand the patient timeline with source and encounter provenance

**Agent:** GPT-6 via Codex
**Commits:** `1abecdcb`, `d69e7d07`, `2e579ad0`, `30b1868f` on `codex/timeline-source-coverage`; PR #51.

**Changed**
- Add bounded patient timeline sources for vitals, orders, tasks, follow-ups,
  quick captures and attachments alongside notes, labs, imaging, consults and
  encounters.
- Keep clinical/capture time separate from recorded/updated time. Preserve
  source table, secondary origin and encounter lineage when available.
- Keep missing attachments visible; add direct navigation and synthetic query/UI
  regression coverage.

**Verified**
- Main 0.11.75 source passed exact-head hosted CI, migration/schema checks,
  Android JS bundle and CodeQL before this candidate was started.
- A formatter-preview run passed TypeScript, lint, all 3,031 mobile tests,
  five workflow tests, migration/schema checks and Android JS bundle after
  Prettier corrected two small formatting differences. That run used Jest 29.
- The branch now matches main's Jest 30 lockfile and removes the temporary
  formatter-preview workflow step. Exact-head CI/CodeQL for `30b1868f` is pending.

**Not verified**
- No native Android device, full event taxonomy, live owner data or clinical shift.
- Shift handoff timestamps, transfer-specific events and every historical
  result-stage transition are not yet first-class timeline events.

**Open threads**
- Finish exact-head CI/CodeQL for #51; correct any failing tests/formatting before merge.
- Continue P0 age model, discharge per-item disposition, change-delta review,
  handoff/transfer events, medication reconciliation and physical recovery gates.

**Gotchas**
- The patient timeline remains a bounded projection, not the clinical-history
  version store. Never imply that a current task/follow-up status reconstructs
  every past transition.

---

## 2026-12-14 — Reconcile the three dependency proposals against Jest 30

**Agent:** GPT-6 via Codex

**Changed**
- Integrate the package updates from #46, #48 and #50 against the current lock.
  Retain SDK compatibility checks and routine patch update visibility.
- Declare Node types for tests, model seekTo's seconds argument and specify
  string keys for the Zod 4 photo import record. Four formatter-only changes.

**Verified**
- Clean install, TypeScript, offline Expo SDK check and five workflow tests.
  The SDK 57 CLI patch removes the remaining Zod 3 dependency. npm audit
  reports 0 critical, 3 high and 38 moderate, including the router chain.
  Check the integration PR for the full mobile suite and Android JS export.

**Not verified**
- Native Android or real archives. No forced router major upgrade.

---
What each session did, in its own words. **Newest entry first.** Every session adds one
before it finishes — it is the only thing the next session is guaranteed to read.

Keep entries short and honest. "Verified" means you ran it and saw it pass; everything else
belongs under "Not verified". Past entries are history: correct them only if they were
wrong, never rewrite them to look better.

> ### Template — copy this
>
> ```markdown
> ## YYYY-MM-DD — <what the session was about>
>
> **Agent:** <model> via <tool>
> **Commits:** <hashes or "none">
>
> **Changed**
> - …
>
> **Verified**
> - `npm run check` green (N tests) / anything else you actually ran
>
> **Not verified**
> - …
>
> **Open threads** (what the next session should pick up)
> - …
>
> **Gotchas** (something that cost you time, so it costs nobody else)
> - …
> ```

---

## 2026-12-13 — Review rounds, lab summaries, backups and SDK updates

**Agent:** GPT-6 via Codex
**Commits:** 0.11.75/code 91 source candidate, no schema change.

**Changed**
- Reset active-shift review on new encounters in the admission transaction.
  Reuse the read-only patient snapshot on rounds. Keep tied latest lab flags
  and require inclusive reference endpoints. Measured values still allow bounds.
- Separate unreadable backup keys from first setup. Retry failed reads, bind
  share confirmation to the original snapshot, and rotate only matching archives.
- Split tooling from runtime updates and check Expo's local SDK map in CI.
  Update cross-spawn, node-forge, ws and terser within existing constraints.

**Verified**
- Baseline check passed 3,015 mobile tests and five workflow tests. Seven
  regression cases failed on the old code. Updated lab, shift, snapshot and
  backup suites passed, including the 40-patient simulation. One local round
  setup timed out under concurrent load and passed in a serial retry.
- See the PR checks for the full candidate run, migrations and Android bundle.

**Not verified**
- No signed APK, native device, real shift or second-device restore in this run.

**Open threads**
- See the [remaining audit work](IMPLEMENTATION.md) and #21. Review remaining
  npm advisories with compatible upstream releases before changing SDK pins.

## 2026-11-29 — Verify clean 0.11.74 owner startup and review the proposed add-ons

**Agent:** GPT-6 via Codex.
**Commits:** Documentation only. The installed app uses the signed `b203b23` runtime.

**Verified**
- On A52s, matched the installed owner signer, upgraded to 0.11.74/code 90,
  checked the all-status patient list, and reset only the owner app as requested.
  Two cold starts, an empty list, patient intake and shift setup opened afterwards.
- `npm run check` passed 3,015 mobile tests and five workflow tests on `b203b23`.
- The other .74 ZIP carries code 90, six later migrations and 60 tables versus
  54 on main. It adds redundant draft stores and a second result workflow.
  Manual lab entry creates result work, while photo import inserts the panel directly.
- The 16-file add-on patch dry-runs and labels all 80 audit actions. A synthetic
  run of its redacted SBAR retained the name and ID in appended shift free text
  and kept the bed. Custom phrase writes need dataset ownership checks.

**Open threads**
- Keep the accepted .74 runtime for first shift use. Review structured allergy
  and home-medication changes separately with one result workflow and native
  acceptance. Treat audit filter completeness and add-on privacy as test gates.

**Not verified**
- The proposed variants' full suites or native behavior, and a real clinical shift.

## 2026-11-29 — Review the .73 bedside audit and deliver .74

**Agent:** GPT-6 via Codex.
**Commits:** Version 0.11.74/code 90, with no new schema migration.

**Changed**
- Correct allergy banner semantics and round elapsed time down in the existing
  previews. Keep the original allergy entry visible.
- Add rate and seek to the existing voice row. Confirm legacy draft voice
  removal and keep the confirmation tied to the focused draft and file.
- [Bedside audit and acceptance](bedside-audit-0.11.73.md) records the
  external patch decisions and signed APK evidence.

**Verified**
- `npm run check`: 3,015 mobile tests in 199 suites plus five workflow
  tests. Forty-patient simulated shift and Tehran calendar tests pass.
- Matching Hermes payloads in signed owner and isolated QA APKs. A52s QA
  upgrade from .71, lab context, note recovery, actual voice playback, and
  result follow-through across discharge passed with synthetic data.

**Not verified**
- Live personal-data upgrade, full real shift, physical notification reboot or
  deep Doze, and the owner's chosen background-backup provider.

## 2026-11-29 — Review Preview .51 and integrate the applicable fixes

**Agent:** GPT-6 via Codex.
**Commits:** Version 0.11.73/code 89, with no new schema migration.

**Changed**
- Reject authenticated archives with tables or columns the installed schema
  cannot preserve, before placing media. The encrypted container stays compatible.
- Use real Jalali months in date shortcuts and fix abbreviated years across
  century boundaries. The timeline separates consult phases and shows only the
  date on date-only admission cards.
- [Preview review and 0.11.73 acceptance](preview-review-0.11.51.md) maps the
  proposal to current code, explains the divergent migrations and records the APK.

**Verified**
- `npm run check`: 2,985 app tests in 198 suites and five workflow tests.
- Read the source patch and the guide. The patch dry-runs against .50 and
  fails against .72. Both targeted time-zone runs passed.
- The isolated Android 16 QA build rejected a divergent synthetic archive
  with intact records and media, then restored an older canonical one. Native
  timeline labels and the signed owner APK were checked.

**Not verified**
- Preview binary, Preview-specific test logs, or physical A52s operation. Audio
  clip editing and provider-verified background backup remain open design work.

## 2026-11-28 — Track result receipt, review, decision and closure

**Agent:** GPT-6 via Codex.
**Commits:** App source `8676be5`, version 0.11.72/code 88, migration 0033.

**Changed**
- One next action on the existing result follow-up card. Record receipt, review
  and a decision before explicitly closing. The long-press action corrects a
  mistaken open stage. Legacy closed records gain no invented milestones.
- Discharge shows the phase of open results and rejects a stale preview. It
  preserves the patient, encounter, open work, and reminder deadline.

**Verified**
- `npm run check` passed 2,977 mobile tests in 198 suites plus five workflow
  tests. The generated migration set matches the schema.
- Owner arm64 and isolated x86_64 QA APKs use the same Hermes payload and
  signing certificate. APK identity, version code and native ABI were checked.
- Installed .71, upgraded to .72 in place on Android 16 and tested receipt
  across cold start, review, Back dismissal, decision, discharge with open
  work, and explicit closure. See [the QA report](validation-0.11.72.md).

**Not verified**
- A52s result workflow, reminder reboot/Doze and owner data upgrade. ADB
  found no physical device in this session.

**Open threads**
- Issue 21 still has open broader workflow and device checks. Its explicit
  result follow-through is implemented and accepted on the emulator.

## 2026-11-28 — Close 0.11.71 release verification and record reminder limits

**Agent:** GPT-6 via Codex.
**Commits:** Documentation only. Signed and tested app source remains `92f291d`.

**Verified**
- `npm run check` passed 2,971 mobile tests and five workflow tests.
- Added the previous A52s cross-device restore and native rounds sweep to
  [the release report](validation-0.11.71.md#a52s-physical-acceptance).
- A synthetic reminder appeared while the Android 16 QA app was in the
  background and the emulator remained in forced deep Doze. A separate
  reminder was re-registered and delivered after reboot without opening the app.
- The Android 16 cold-start trial exposed a real boundary: if the Expo boot
  receiver runs after the deadline, the expired trigger is discarded. The
  app's open task survives the missed notification.

**Not verified**
- A52s reboot/Doze in this run because USB was unavailable. The signed owner
  package has not been upgraded over live records.

**Open threads**
- Issue 21 retains explicit result receipt/review/closure and remaining workflow
  and device evidence. Do not treat a posted notification as proof of review.

## 2026-11-28 — Complete physical A52s archive and workflow acceptance

**Agent:** GPT-6 via Codex.
**Commits:** Documentation only. Tested app source remains `92f291d`.

**Verified**
- `npm run check`: 2,971 app tests and five workflow tests.
- Isolated A52s .70-to-.71 upgrade preserved the fixture. Its Hermes bundle
  matches the signed arm64 owner APK byte-for-byte.
- Physical SAF backup/restore and wrong-password protection passed with
  independent table and file-byte comparison. Same-day ABG/VBG, discharge
  and retained tasks passed. Android delivered a background task notification
  that opened its exact task. Highlight, text and crop survived cold start
  and preserved both image sources. Full evidence in
  [validation-0.11.71.md](validation-0.11.71.md#a52s-physical-acceptance).

**Not verified**
- Production upgrade with the owner's data, delivery after reboot/Doze and
  representative all-day physical timing.

**Open threads**
- Issue 21 retains explicit result closure and the remaining workflow review.

## 2026-11-28 — Verify ward follow-through and same-day lab trends

**Agent:** GPT-6 via Codex.
**Commits:** App source `92f291d`, PR 32.

**Changed**
- Space chart points by elapsed time, preserve ties without implying a change,
  and show sample clocks for one-day lab series.
- List discharge consequences by record. Reject stale titles, deadlines or
  changed rows at publication while preserving the draft and open work.
- Catch and redact failed automatic backup checks on startup and foreground.
- Candidate version 0.11.71/code 87. No schema or backup format change.

**Verified**
- `npm run check`: 2,971 app tests and five workflow tests. Inspected the
  signed arm64 APK and compared the exact Hermes bundle with the QA variant.
- A52s .70 stored an encrypted synthetic archive in a Documents test folder.
  Isolated .71 emulator passed elapsed lab charts, named discharge work,
  40-to-39 active count, wrong password, restore and independent archive read.
  See [validation-0.11.71.md](validation-0.11.71.md).

**Not verified**
- The A52s disconnected before the .71 install. The owner's installed
  dataset was never opened or changed. Full hardware shift and reminder
  delivery through reboot or Doze remain separate acceptance work.

**Open threads**
- Issue 21 retains explicit result closure and related workflow choices.

## 2026-11-27 — Keep the active shift and lab trends scoped to current evidence

**Agent:** GPT-6 via Codex.
**Commits:** `c82e049` on `codex/shift-lab-integrity`, based on PR 23.

**Changed**
- Show the current encounter in the active deck and retain the original shift
  membership for history. Hide explicitly discharged patients from rounds while
  keeping their open work in the existing tasks screen.
- Split lab trends and bedside review by recorded context. Keep ambiguous values
  in raw history. Add nullable specimen and method; old drafts still publish.
- Bump the APK candidate to 0.11.70/code 86.

**Verified**
- `npm run check` passes 2,967 app tests and five workflow tests. The accelerated
  24-hour shift checks 40 patients, the live episode, and historical ownership.
- Inspected the signed owner APK. The separate A52s QA package has the same JS
  payload and passed the synthetic migration, transfer, discharge, task and lab
  checks. See [validation-0.11.70.md](validation-0.11.70.md).

**Not verified**
- Production upgrade on the owner's data, full real-time shift and backup /
  media / notification acceptance are still open.

**Open threads**
- Issue 21 tracks the pending discharge reconciliation and remaining clinical
  workflow and device gates.

## 2026-11-27 — Require a current discharge preflight before publication

**Agent:** GPT-6 via Codex.
**Commits:** `4f96f82` on `codex/discharge-preflight` (PR 23) follows
`2ad3231` (PR 22).

**Changed**
- Read the discharge consequences in one episode-scoped snapshot. Keep
  patient-level work, reject stale or failed previews, and compare affected
  IDs in the same transaction as discharge and raw draft retirement.
- Keep the existing screen and show pending follow-ups alongside other
  work that stays open. See [validation-0.11.69.md](validation-0.11.69.md).

**Verified**
- Both original mounted-screen regressions reproduced on .68. The fix
  preserves the draft and blocks discharge until explicit retry.
- Full `npm run check` passes 2,959 app tests and five workflow tests.
- Exact-source hosted CI and both signed APK inspections pass. Native
  .50-to-.69 upgrade, 40-to-41 shift intake, cold draft recovery and
  discharge with an outstanding task pass on the read-only synthetic AVD.

**Not verified**
- Physical phone, timed native shift, and .69 full-archive comparison remain
  open. Per-item result reconciliation is future work.

**Open threads**
- Test the signed .69 owner artifact on the phone, including the timed
  40-patient shift, image markup, alarms and recovery.
- Continue the issue 21 specimen/context and ward transfer findings before
  expanding clinical features. Confirm active versus historical encounter
  presentation for existing shift members.

**Gotchas**
- Drizzle's method form of `unionAll` takes one branch per call.
  The real SQLite projection test covers all four branches.
- Use a short Windows checkout for clean release builds. The longer review
  path generated a 352-character Ninja object path and failed.

## 2026-11-27 — Reconcile review branches and protect ward batch intake

**Agent:** GPT-6 via Codex.
**Commits:** `1ea3f8b` on `codex/ward-intake-readiness`, combining PRs 17–19.

**Changed**
- Preserve the displayed admission in the all-admitted shortcut. Validate
  the complete census inside the membership transaction and refresh on
  conflict. Retain the existing button and per-patient picker.
- Reconcile the October .65 native report with the current work. Update signer
  backup instructions to name the two required files.

**Verified**
- Both new mounted-screen SQLite witnesses fail before and pass after the fix.
  Prior .65 owner APK metadata, signature, library set and SHA-256 match.
- Full `npm run check` passes 2,956 app tests and five workflow tests,
  including the accelerated SQLite shift with 40 patients and 24 simulated hours.
- See [validation-0.11.68.md](validation-0.11.68.md) for check results, GitHub
  bases and native boundaries.

**Not verified**
- No physical phone was attached during this review. A full timed native
  shift, provider/reboot reminder recovery and physician acceptance remain.

**Open threads**
- Finish .68 upgrade, intake and owner-phone acceptance. Coordinate the
  draft review stack before merging main.
- Continue minimal ward intake, timed result follow-through, and the private
  doctor/occasion deletion proposal after proving retained-action safety.

**Gotchas**
- PR 19 and its current base PR 18 are sibling histories after `89f60d9`.
  Check the integrated tree. The original .65 checkout still has October
  documentation and separate untracked review work.

## 2026-10-12 — Close combined age/menu native acceptance and reconcile the ledger

**Agent:** GPT-6 via Codex; primary verification and documentation.
**Commits:** `58642e8` on `codex/age-certainty`. This local evidence was saved
with the November continuation.

**Changed**
- Record actual .65 owner/QA APK hashes, exact-source CI, in-place upgrade,
  independent full-archive comparison, native menu/age/cold acceptance and limits.
- .64's inherited repair is accepted on .65; no standalone .64 native pass.
- Replace stale chronological ledger checkpoints with one current checkpoint
  and report links. Diagnostic repair, place recovery/handled device rejection
  and the empty-place query boundary are no longer described as unfinished.
- No application bytes, schema, dependency, permission or archive scheme changed
  by this documentation checkpoint; unrelated untracked review work is preserved.

**Verified**
- Frozen .65 and normal push pass197 suites/2,949 app tests plus five workflow
  checks, typecheck/lint/format and zero lint warnings. Exact-source hosted CI
  succeeds on58642e8. Both actual signed APKs pass version/code/ABI/signer/JNI
  inspection; dist/MedOS-0.11.65.apk is the local owner artifact.
- Native .50-to-.65 upgrade checks every53-to55 table,41 original synthetic
  patients/248 notes and34 media byte hashes; exact technical deltas are checked.
- Separate42-patient fixture and whole before/after-cold archives check all55
  tables with52 identical. Notes/raw conflicting DOB/notebook drafts and34
  media hashes remain unchanged; only enumerated backup/startup receipts differ.
- Actual Back/above-dialog dismissal, original extension editor/clean Close,
  header/deck withheld age and distinct cold PID pass without matching app fatal
  in the bounded action intervals. Normal owned AVD shutdown removes PID/serial;
  both base image lengths/hashes remain unchanged.

**Not verified**
- No physical phone, full timed40-patient shift, second-device/provider/power
  recovery, actual reminder delivery/Doze/reboot or physician clinical acceptance.
- Rich text, other notebook/doctor recovery, full outpatient/follow-up workflows
  and selected local clinical/use-history evidence are still work. No merged
  main branch, public APK release, complete product or crash-free claim.

**Open threads**
- The private doctor/occasion proposal remains unintegrated. Reproduce/fix the
  completed doctor's retained identity and enabled communication/rating/profile/
  edit actions before adoption; verify actual current overlay SQL/UI/types/lint.
- Remaining contracts and native/physical gates are in IMPLEMENTATION.md;
  do not mistake old checkpoint prose for another pending implementation.

**Gotchas**
- The read-only AVD base is .50, not the previous overlay's .63. Departed host
  processes and short observers are not accepted completions; cause is unknown.
- Keep System UI ANR, null-root/provider/field probes and the ineffective
  far-edge tap separate from accepted app behavior. The above-dialog tap passes.
- 159 historical private APK copies were moved after verified size/hash copies
  to the ignored artifact archive (private .65 manifest); preserve its mapping
  when reusing old QA helpers. Backups, keys, current artifacts and bases remain.

## 2026-10-12 — Withhold unestablished imported age and freeze combined acceptance

**Agent:** GPT-6 via Codex; primary implementation and verification.
**Commits:** this source checkpoint, based on94b43c0; codex/age-certainty.

**Changed**
- .65/code81: future imported DOB/invalid clock cannot display newborn age or
  calculate negative/NaN years. Use civil days, preserve same-day unknown hour,
  manual fallback and leap-day boundaries. No stored identity or schema changes.
- Inherit .64 menu/edit repair; accept both on one frozen .65 APK. No standalone
  .64 APK/native pass. Reports preserve exact source attribution and remaining gates.

**Verified**
- Private actual-source age witnesses four red/one green, then all five green.
- Five integrated suites/119 tests plus actual doctor/occasion suites35 tests pass.
- Full197-suite/2,949-app-test check and five workflow checks pass, with
  typecheck/lint/format, zero lint warnings and unchanged checked bytes.
- .64 normal push repeats197 suites/2,945 app tests and five workflow checks,
  zero lint warnings; exact-source hosted CI succeeds on94b43c0.

**Not verified**
- .65 normal push/CI/APKs/native pending at this source checkpoint.
  No physical phone/full timed shift; .63 remains the inspected owner artifact.

**Open threads**
- Finish .65 software and frozen artifacts; native inherited menu dismissal/edit/
  cold and honest age display, then owned AVD shutdown/base-image verification.
- Private doctor/occasion recovery is unfinished and unintegrated. Other notebook
  recovery/rich text/full workflows/local agent evidence and physical gates remain.

**Gotchas**
- Normal form rejects future DOB already. Preserve imported records but withhold
  derived age; do not silently invent0 days or replace a conflicting DOB with fallback.
- Birthday is a civil date, not an inferred hour. Keep same-date later hour valid.
- Source tests/CI do not prove an intermediate version was installed or tested.

## 2026-10-12 — Dismiss extension menus and retain the original edit choice

**Agent:** GPT-6 via Codex; primary implementation and verification.
**Commits:** this source checkpoint, based on57ae67e; codex/extension-menu-continuity.

**Changed**
- .64/code80: existing extension menu dismisses on Back/outside. Its retained
  editor choice reuses original row/dataset/focus/read/latch admission and SQL
  validation. No new control/module/dependency/schema/archive/key.
- Complete .63 validation documentation; keep the unfinished doctor/occasion
  proposal private. Clinical data, .61 note and .62/.63 recovery guards remain.

**Verified**
- Original six navigation witnesses red with29 earlier tests passing;35 pass
  after repair. Integrated101 places tests, final35 and types pass; first full
  check stops on the Promise callback contract, repaired without weakened tests.
  Final full197-suite/2,945-app-test check and five workflow checks pass, with
  typecheck/lint/format, zero lint warnings and unchanged checked bytes.
- .63 normal push/exact-source CI/both inspected APKs, native recovery/copy/star/
  report chooser/local URI read/clear/cold and four complete authenticated archives
  pass. All55 tables compared,49 identical;41 patients/34 media hashes preserved.
  See validation-0.11.63.md; initial System UI ANR and failed probes remain explicit.

**Not verified**
- .64 normal push/CI/APKs/native pending. No physical phone, timed full shift
  or clinical validation. The read-only AVD remains owned for the next acceptance.

**Open threads**
- Finish frozen .64 software/native dismissal/edit/cold and shutdown/base hashes.
- Other notebook recovery/doctor actions, rich text, full workflows/local agent
  evidence and physical gates remain; see IMPLEMENTATION. Avoid blind integration
  of the interrupted private doctor/occasion proposal or claims of completion.

**Gotchas**
- A three-choice Android Alert without cancelable:true cannot escape on Back.
- Validate edit navigation with the existing SQL basis, not only cached UI rows.
- Native trees can precede hydration; require fresh acknowledged markers before
  declaring a missing row. Coordinates must come from observed bounds.

## 2026-10-12 — Bound default diagnostics and handle report actions

**Agent:** GPT-6 via Codex; two GPT-6.1 Sol/xhigh helpers provide private
proposals/reviews. Primary owns integration, repairs and verification.
**Commits:** this source checkpoint, based on159c996; codex/diagnostic-boundaries.

**Changed**
- .63/code79: content-free default technical projection, exact useful notices,
  strict bounded legacy log reads, persistent incomplete-write signal and
  bounded immutable share files pinned through native awaits.
- Catch share/clear/copy/retry errors; retain original screen lifetime/focus and
  single-flight intent. Keep clinical export separate. No new module/dependency/
  schema/permission/archive scheme. Preserve .62; fix explicit empty-place filter.
- Preserve both original startup SQL tests. Repair installed Android's trailing
  directory slash mismatch and strengthen the cache stand-in, not its assertions.

**Verified**
- Private source-backed red witnesses; integrated146 tests, final65 targeted
  tests and installed-contract URI witness red3/green8. See validation-0.11.63.md.
- Full197-suite/2,939-app-test check and five workflow checks pass, with
  typecheck/lint/format and zero lint warnings. Checked bytes stay unchanged.
- Independent installed-contract in-memory review finds no additional issue;
  this is not device/filesystem execution.
- .62 normal push and exact-source hosted CI succeed on159c996.

**Not verified**
- .63 normal push/CI/APK/native pending at this source checkpoint.
  No physical phone; .61 remains the inspected owner APK.

**Open threads**
- Complete frozen software check/push and native .62/.63 acceptance, then owner APK.
- Other notebook recovery/doctor actions, rich text, full shifts/workflows, local
  agent evidence and physical gates remain; phone is not the only open work.

**Gotchas**
- A proposal must not replace existing tests with unrelated new ones.
- Directory.uri ends in slash on Android; use File.name plus exact owner check.
- Native move is not atomic overwrite; chooser closure is not recipient reading.
- User steering may interrupt PTY sessions: use an owned hidden worker and its
  completion/source manifest, not a partial log, as long-running check evidence.

## 2026-10-12 — Recover places/extensions and retain original device choices

**Agent:** GPT-6 via Codex; helper GPT-6.1 Sol/xhigh proposes privately; primary
reviews, adds boundaries and owns all integrated verification.
**Commits:** this source checkpoint, based on825ef23; codex/place-recovery.

**Changed**
- .62/code78: existing trash recovers places/extensions with bounded queries,
  original parent/lifecycle and required transactional audit. Preserve .61 note
  guards and separately deleted children. No route/schema/dependency change.
- Copy/call/map and star retain original shown row/dataset/focus/mount/read/latch;
  counters follow native acknowledgment, optional haptic failure stays optional.
- Reject runtime form metadata keys; preserve supported fields/search/null and
  explicit valid reassignment. Record limitations in validation-0.11.62.md.

**Verified**
- Source-backed private red witnesses, then primary's independent frozen98-test
  proposal run. Additional24 runtime-key witnesses red before guard.
- Integrated170 targeted tests, final88 after lint repair; full188-suite/2,879
  app-test check, five workflow checks, typecheck/lint/format, zero lint warnings.
- Source/WIP unchanged during checks; PR12's documentation825ef23 CI succeeds.

**Not verified**
- .62 push/hosted CI/native/APK pending at this source checkpoint. No real call,
  message, native external app or physical phone test; .61 APK remains available.

**Open threads**
- Complete normal push/source CI. Accept .62 native copy/recovery with the next
  frozen candidate if combining with diagnostic repair; do not reuse .61 proof.
- Implement private content-free diagnostics, persistent incomplete-write signal
  and bounded pending-safe share cache. Close explicit empty-place query filter.
- Other notebook trash/doctor actions, rich text, full workflows, local agent use
  evidence, native pressure/input and physical gates remain; see IMPLEMENTATION.

**Gotchas**
- Never copy an old mirrored TrashScreen over .61 note lifecycle guards.
- Correlated page.id needs the fixed qualified alias; lifecycle qualification was
  already correct. Native optional haptics can throw before returning a Promise.
- Render map callback as an event-bound button, not a ref-reading closure pushed
  into a render array; stable empty row constants avoid dependency warnings.

## 2026-10-12 — Deliver inspected .61 APK and native note acceptance

**Agent:** GPT-6 via Codex; primary native integration and verification.
**Commits:** application3ee0ce5; this documentation checkpoint. Draft PR12.

**Changed**
- Deliver dist/MedOS-0.11.61.apk,arm64/code77 from frozen3ee0ce5; record exact
  hashes, installed-byte provenance and the limited native acceptance matrix.
- No additional application change. Private proposals are not integrated.

**Verified**
- Normal push repeats183 suites/2,759 app tests and five workflow checks,
  zero lint warnings; exact-source hosted check/bundle succeeds.
- Both signed APKs pass version/code/ABI/certificate/JNI checks. Actual native
  note create/pin/edit/version-restore/delete/trash-restore/cold restart passes.
- Independent authenticated three-archive comparison covers all55 tables,
  preserves every old record,41 patients and34 media byte hashes. The one new
  note retains four versions and original context. Owned AVD shuts down with
  both base-image hashes unchanged; source/WIP remained frozen during builds.

**Not verified**
- Physical phone, full timed40-patient shift, broad native interruption and
  clinical applicability. Initial System UI ANR/boot delay remain in the report.

**Open threads**
- Integrate/review the private content-free diagnostic proposal and corrected
  places/extensions trash/device-action proposal, one clear checkpoint at a time.
- Other notebook trash, rich text, full follow-up/outpatient workflows, native
  pressure/input and physical gates remain. Local coding-agent use history/export
  is a recorded requirement, not the current error log. See IMPLEMENTATION.md.

**Gotchas**
- Production AVD denies root; use authenticated owner-controlled archive copies
  for independent full-state evidence. Note-specific saved wording and flattened
  version rows require actual native selectors, not assumed generic helpers.

## 2026-10-11 — Verify new AI reviews and close ordinary note mutation gaps

**Agent:** GPT-6 via Codex; primary implementation and verification.
**Commits:** this source checkpoint, based on8ecaa67.

**Changed**
- .61/code77: validate original patient/episode on ordinary note writers; typed
  and runtime correction allowlist; defined-field merged search; atomic required
  delete/restore audit. Preserve explicit null and original closed episodes.
- Retained pin/delete and trash restore carry compact immutable-version/lifecycle
  evidence, original dataset, mount and focus; list bounds stay unchanged.
- Classify the supplied reports against actual source; record the owner's new
  local coding-agent evidence requirement and separate selected-export contract.

**Verified**
- Original red witnesses for audit/ownership/runtime patch/search and four
  rendered-card lifetime/focus cases, plus imported-empty version ownership.
- Final full check:183 suites/2,759 app tests and five workflow checks;
  typecheck/lint/format, zero lint warnings. Final parent focused set45 tests.
- Public main2dcd60b/.50 and PR11's8ecaa67/.60 verified; open PR heads refreshed.

**Not verified**
- .61 push/hosted CI/frozen APK/native acceptance pending at this source commit;
  physical phone, full timed shift and physician review were not performed.

**Open threads**
- Complete .61 frozen build/inspect/native note acceptance and owner artifact.
- Default diagnostic text safety/handled sharing, then local agent-readable use
  history with explicit scope/completeness. Places actions and notebook trash,
  rich text, full workflows/native pressure and phone gates remain; see
  validation-0.11.61.md and IMPLEMENTATION.md. No broad rewrite is justified.

**Gotchas**
- Single-table Drizzle projections remove outer qualifiers inside correlated
  SQL; the action/lifecycle consumers retain a join. Keep real SQLite tests.
- The old cross-patient trash fixture must inject legacy bad SQL directly;
  guarded public create now correctly refuses it. Do not relax its assertion.

## 2026-10-11 — Deliver verified .60 optional-lock repair and owner APK

**Agent:** GPT-6 via Codex; primary integration and native verification.
**Commits:** application source e34e79e; this documentation checkpoint.

**Changed**
- Record the final no-credential repair independently of first-source evidence.
- Deliver the signed arm64 dist/MedOS-0.11.60.apk; no additional app change.

**Verified**
- Full source check: 182 suites/2,734 app tests, five workflow checks,
  typecheck/lint/format, zero lint warnings. Normal push repeats it (Jest 221.912s).
- Exact-source hosted CI succeeds. Both APKs pass actual version/code/ABI/signer/
  essential-JNI inspection; installed QA bytes match. Exact hashes and build
  warnings are in validation-0.11.60.md.
- Actual no-enrollment refusal, enable cancel/retry, repaired disable after PIN
  removal, enrolled disable cancel/success and cold cancel/retry pass on final
  QA bytes. The original 41 synthetic patients remain. No MedOS fatal is observed
  in this bounded run. Owned VM closes normally; persistent base hashes stay intact.

**Not verified**
- Physical phone, general native failure injection, alarm delivery/reboot/Doze,
  media/IME/provider/power and full timed heavy shifts. The product is not finished.
- Private next-slice proposals are not integrated app features or acceptance.

**Open threads**
- Handle places/extension phone, clipboard, usage-write and haptic failures with
  original dataset and current source-screen ownership. A failed optional counter
  must not turn an acknowledged copy into a reported copy failure.
- Extend existing trash to notebook records, preserving original parent context
  and separately deleted children; test stale callbacks, required audit rollback
  and complete compatible archives. This is not permanent notebook edit history.
- Prove rich-editor native IME/selection/snapshot drain before schema integration;
  retain the single AutosaveScope and exact plain/NULL/history/export compatibility.
- Complete the follow-up loop and measured 40-patient native shifts; physical and
  physician acceptance remain separate. Do not claim that only phone testing remains.

**Gotchas**
- Boot wait and initial UI probe fail because of delayed boot/System UI ANR;
  observed Wait exposes the same app PID. A too-early retry snapshot is also
  retained. Use bounded fresh snapshots; do not invent app fixes for those failures.
- The normal compressed hierarchy hides the covered clinical list; uncompressed
  diagnostic nodes are not ordinary accessibility exposure.
- App source/HEAD stay frozen throughout checks/builds. Unrelated untracked
  review documents remain unchanged. PR 11 stays draft; no PR is merged here.

## 2026-10-11 — Repair explicit lock removal after device credentials disappear

**Agent:** GPT-6 via Codex; primary native investigation and integration.
**Commits:** first .60 source 22ee485; this final-repair checkpoint.

**Changed**
- Allow explicit optional-lock removal when actual device enrollment is NONE;
  enrolled authentication and acknowledgment failure behavior stay intact.
- Add six regression/safety tests; no version/dependency/schema/permission change.

**Verified**
- First source passes the full 2,728-test check, normal push and exact hosted CI.
- Actual installed bytes, native camera grant, cancel/retry, grace return and
  cold lock pass in bounded emulator observations. Native no-credential disable
  fails on 22ee485; one software witness also fails before the repair.
- All 35 focused tests pass after repair (5.187s); full check passes
  182 suites/2,734 tests/five workflow checks (Jest 233.077s), zero lint warnings.
  The owned VM closes normally and both persistent base hashes remain unchanged.
  Details are in .60 validation.

**Not verified**
- Repaired-source push/CI/new frozen QA/native/owner APK are pending.
- Physical authentication/media/delivery/power/provider and complete long shifts.

**Open threads**
- Check/freeze/push this repair and accept actual no-credential removal, enrolled
  cancel/retry/cold state on newly inspected QA bytes; build the owner arm64 APK.
- Rich text, notebook recovery, full follow-up and measured shifts remain open.
- Handle the places-list phone intent rejection; private next-slice proposals
  are not integrated implementation or acceptance.

**Gotchas**
- The test VM had 60-second grace initially. Native radio selection is selected,
  not checked; an uncompressed diagnostic tree includes hidden controls.
- Initial boot wait/System UI ANR are preserved as environment evidence. They
  do not justify calling the app crash-free or its cold-start time accepted.

## 2026-10-11 — Handle settings and optional-lock native failures

**Agent:** GPT-6 via Codex; primary .60 implementation/integration. Two
GPT-6.1 Sol/xhigh helpers supplied private next-slice investigations only;
no helper proposal is integrated or counted as verified implementation.
**Commits:** this .60 source/checkpoint commit, following frozen .59 `b8820f9`.

**Changed**
- Catch existing settings/lock native failures; preserve retry, one prompt and
  original dataset admission. Refuse retained old callbacks and orphaned UI.
- Expose failed lock-setting reads through existing retry feedback; preserve
  mounted content and withhold stale lock decisions.
- Version .60/code76 only; no dependency/schema/route/permission/archive change.
- Record .59's actual installed/native/CI evidence without borrowing it for .60.

**Verified**
- Actual original LockGate fails four regression witnesses before its repair;
  all 29 focused settings/lock tests pass afterward (7.214s). Final full check:
  182 suites/2,728 app tests/five workflow checks (236.423s), zero lint warnings.
- .59 exact b8820f9 CI succeeds; installed QA bytes match. Same-PID camera-grant
  return updates the mounted card; actual alarm switch changes two occasion
  windows from one hour to zero. Owned AVD later closes, preserving both hashes.

**Not verified**
- .60 push/CI/frozen APK/native acceptance are pending at this entry.
- Physical authentication/media/reminder delivery/power/provider and long shifts.

**Open threads**
- Push the checked .60 source, build frozen QA and owner APKs, then record
  exact-source CI, installed bytes and actual native acceptance.
- Rich text, notebook trash, full follow-up loop and measured shift gates remain
  in IMPLEMENTATION. The physical phone is not the only remaining work.

**Gotchas**
- Native callback types can be void while async functions still reject. Catch
  failures inside the action; do not assume a toggle awaits its callback.
- .59 boot automation/SystemUI failures predate app installation. The initial
  bounded shutdown wait timed out, but later PID/serial/hash checks pass.

## 2026-10-11 — Verify replay-safe permission cleanup without a lint warning

**Agent:** GPT-6 via Codex; primary integration, no new delegation.
**Commits:** initial .59 `f2fecac`; this cleanup/checkpoint commit.

**Changed**
- Remove the redundant cleanup counter increment; mounted lifetime and each new
  read fence old responses. Add real StrictMode setup/cleanup replay coverage.
- Keep the existing UI and fix checkpoint wrapping; no further runtime feature.

**Verified**
- Actual focused suite: 15 tests (3.472s); final full check: 179 suites/2,699
  app tests/five workflow checks (247.218s), zero lint warnings. Initial source
  normal push and exact f2fecac hosted CI succeed. PR11 is attached and draft.

**Not verified**
- Frozen .59 APK/native return/special access/delivery and the physical phone.

**Open threads**
- Push this exact source, build private x86 QA and inspect installed bytes;
  witness real native settings return before any acceptance/owner artifact claim.
- Optional lock callback rejection is now reproduced in two private software
  probes; it is not a phone crash witness. Continue that repair, notebook trash,
  rich text, follow-up loop and measured shift gates in IMPLEMENTATION.

**Gotchas**
- Native permission reads have no cancel API. Do not remove the mounted/latest
  result checks or suppress the hook warning with a copied old counter.

## 2026-10-11 — Refresh actual permission state and handle native settings failures

**Agent:** GPT-6 via Codex; primary integration, no new delegation.
**Commits:** this .59 application/checkpoint commit, following delivered `7d1dfc4`.

**Changed**
- Refresh current grants after returning from Android Settings; refuse stale read
  results and retained/unmounted/repeated native actions. Handle native failures
  with existing retry/error UI. Mark the stored backup folder as selected.
- Shorten settings copy, remove exact-delivery and unmeasured image-size claims.
  Version .59/code75 only; no dependency/schema/route/permission/archive changes.

**Verified**
- Unchanged .58 check: 178 suites/2,684 tests; source .59 check: 179 suites/2,698
  tests and five workflow checks. Typecheck/lint/formatting pass (Jest 203.978s).
- Before resume/grant witness fails, after passes; 14 focused failure/race/
  focus/unmount/action/cleanup scenarios pass. Diff and lock-version scope checked.

**Not verified**
- .59 installed APK, native Settings return, exact access/delivery and physical
  phone acceptance are pending; see validation-0.11.59, not the .58 report.

**Open threads**
- Build and inspect frozen .59 x86/owner APKs, test real settings return and
  exact-alarm access separately, then record normal push/CI and keep PR11 draft.
- Review optional app-lock callback rejection/late confirmation, then notebook
  trash, rich text, full follow-up and measured shifts in IMPLEMENTATION.

**Gotchas**
- Use the existing expo-router/react-navigation export; do not add a separate
  navigation dependency. Preserve unrelated untracked documents and frozen builds.

## 2026-10-11 — Accept the frozen .58 recovery candidate and record exact artifact evidence

**Agent:** GPT-6 via Codex; primary native/artifact integration, no further delegation.
**Commits:** application `5304451` + `7d557fe`; this documentation-only delivery.

**Changed**
- Record exact-source .58 CI/APKs and real companion/follow-up recovery, retained
  results, denied permission, retry and cold-start evidence. Update current gates.
- No application/dependency/schema/route/permission/backup changes in this delivery.

**Verified**
- Full software check passes 178 suites/2,684 app tests/five workflow checks.
  Normal source push passes 2,684 (225.755s); exact `7d557fe` hosted CI succeeds.
- Four actual native archives pass independent comparisons of 51 application
  tables, 4,225 prior rows, full history/audit, 32 migrations and 34 media files.
  Final history has 69 versions; context/outcome remain intact and the completed
  follow-up stays completed. See validation-0.11.58.
- Actual signed arm64/x86 APK contents/code74/cert/JNI pass; installed QA bytes
  match. Owned read-only AVD closes with base hashes unchanged. PR10 stays draft.

**Not verified**
- Physical phone; exact/on-time notification delivery, Doze/reboot, provider/low
  space/power/second-device recovery, a full 40-patient shift or clinical review.
- Notification grant alone is insufficient: the accepted synthetic AVD has an
  inexact one-hour OS window. Historical SystemUI/input/ANR boundaries remain.

**Open threads**
- Tighten permission/settings failure handling and the understated alarm-delay
  copy; native exact access/delivery is a separate gate. Then continue notebook
  trash, visual rich text, fuller follow-up and measured shift work in IMPLEMENTATION.
- Keep PRs incremental; no automatic merges or 'only phone remains' claim.

**Gotchas**
- Permission revoke restarts Android's app and changes two occasion OS receipts.
  Explicitly verify those known receipt-only transitions; never exclude clinical
  rows broadly. Final/cold occasion rows and media match the original fixture.
- Do not edit source/HEAD during a build. Both final APKs belong to `7d557fe`,
  not the earlier first-source .58 artifact or this later documentation commit.

## 2026-10-11 — Close an acknowledged outcome after leaving its screen

**Agent:** GPT-6 via Codex; primary follow-on, no additional delegation.
**Commits:** this follow-on to .58 source `5304451`.

**Changed**
- A final retained-screen probe finds that completed outcome input could remain
  open after focus loss during native receipt acknowledgment. Close the local
  acknowledged prompt while mounted; haptics remain limited to the focused
  origin. Failed/refused input stays intact. No navigation/header change.

**Verified**
- The new witness fails before the fix; corrected card/list tests pass31/2.
  Full check passes178 suites/2,684 app tests (209.541s), five workflow tests and
  typecheck/lint/format without warnings. Normal first-source push passes2,683;
  draft incremental PR10 is attached, based on PR9. No PR is merged.

**Not verified**
- New-source APK/native/hosted-CI acceptance. The private inspected x86 APK of
  `5304451` predates this last UI correction and is not the final .58 candidate.
- Physical phone, measured long shifts, provider/interruption/power or clinical
  review. Emulator System UI has a pre-install boot ANR; keep that evidence.

**Open threads**
- Freeze this source, rebuild/inspect x86, accept contact/follow-up recovery with
  independent whole archives, build/inspect owner arm64, push and verify exact-head
  CI. Native receipt delivery remains separate from SQL acknowledgment.
- Notebook trash, rich text, full follow-up and other IMPLEMENTATION gates remain.

**Gotchas**
- Closing a mounted local outcome prompt is different from popping a route or
  presenting feedback on another screen. Focus loss must not leave completed
  input blocked; mount/dataset ownership still apply.

## 2026-10-11 — Recover companions and follow-ups without accepting stale choices

**Agent:** GPT-6 via Codex; primary implementation/verification with one read-only
GPT-6.1 Sol/xhigh review.
**Commits:** this source commit, based on delivered PR9 `d1e9a5c`.

**Changed**
- .58/code74 adds companions and follow-ups to the existing bounded clinical
  trash. Original context/status/result remain; reminder intent is durable before
  native reconciliation, with a short conditional retry notice.
- Include clinical sequence in every recovery basis. Companion delete checks
  shown row/sequence; follow-up status/delete/postpone/result check original
  clinical intent. Keep typed outcomes on refusal; retain focus/dataset ownership
  and consume native choices once. No new dependency, migration or route.

**Verified**
- Four failing stale-action/cycle witnesses reproduce before fixes. Corrected
  integrated recovery/UI run passes198/6; expanded receipt/import tests53/3;
  final follow-up retained-action/card/query tests46/2. See validation-0.11.58.
- Final full check passes178 suites/2,683 app tests (213.035s), five workflow
  tests and typecheck/lint/format without warnings. No new migration; scoped
  lockfile edits and unrelated WIP hashes are verified.

**Not verified**
- New-source native acceptance, owner .58 APK and hosted CI remain pending at
  this source checkpoint. .57 evidence does not accept .58.
- Physical phone/IME/alarm delivery, complete timed40-patient shifts, provider/
  interruption/power acceptance or clinical review.

**Open threads**
- Finish frozen-source .58 checks, native whole-archive acceptance, inspected
  owner artifact and exact-head CI. Keep notebook trash/rich text/full follow-up
  workflow and remaining IMPLEMENTATION gates open; phone is not the sole work.
- Diagnose original short .55 input mismatch and older focus ANR separately.

**Gotchas**
- Drizzle strips ordinary column qualification inside a single-table SQL
  expression. Explicit schema-derived identifiers keep a correlated outer id
  from binding to the inner history id. Native receipt-only changes are not a
  different clinical decision; desired reminder revision still is.

## 2026-10-11 — Deliver lab isolation with independent native state witnesses

**Agent:** GPT-6 via Codex; primary verification, no additional delegation.
**Commits:** frozen application `36d4ff1`; this evidence-only follow-on.

**Changed**
- Record exact-source .57 native ownership/repair/refusal/cold-start and healthy
  deletion/restore evidence, whole-state comparisons and both inspected APKs.
  Update incremental draft PR9 against PR8 and the current execution gates.
- No application source, dependencies, migrations, routes, permissions or backup
  format change in this delivery. Unrelated untracked WIP remains untouched.

**Verified**
- Final evidence-only check passes177 suites/2,625 app tests (208.049s), five workflow
  tests and typecheck/lint/format; normal push repeats checks without bypass.
  Exact-source hosted CI38118700197 passes including migrations and bundling.
- Installed inspected x86 bytes match. Mixed-owner native restore keeps original
  rows, withholds results and preserves healthy access; strict editor refuses.
  Independent repair/cold archives check4,217 rows in51 tables,55 exact prior
  versions plus2 complete new versions,34 media hashes and32 migrations.
- Healthy native delete/restore changes only its parent with required history/
  audit; independent oracles check4,219/4,220 prior rows,59 final versions and
  unchanged children/media. Owned emulator shutdown preserves both base hashes.
- Actual signed arm64 .57/code73 in `dist/MedOS-0.11.57.apk` passes certificate,
  package/ABI/essential-JNI inspection; hashes are in validation-0.11.57.

**Not verified**
- Physical phone/IME, complete timed40-patient shift, provider/interruption/
  low-space/power behavior or clinical review. Native restore repairs version0;
  subsequent cold start is version1, not native version0 first-start proof.
- No MedOS fatal/ANR observed in the bounded window; Android System UI and other
  boot ANRs occurred and are retained. Whole-session health is not established.

**Open threads**
- Rich text, contact/follow-up/notebook trash and complete follow-up flow remain
  in IMPLEMENTATION. Finish prioritized software work without adding a maze.
- Diagnose the original short .55 input mismatch and older focus ANR; do not
  infer physical IME acceptance from later exact ASCII input or surviving PIDs.

**Gotchas**
- A displayed ownership marker must not enter the stored full-row deletion CAS.
  Version0 restore housekeeping and version0 StartupGate are separate witnesses.
- Freeze source through both ABI builds; the owner APK has a different hash
  from private x86 QA. No existing PR is merged automatically.

## 2026-10-11 — Isolate mixed-owner labs without blocking healthy records

**Agent:** GPT-6 via Codex; primary implementation/verification and one read-only
GPT-6.1 Sol/xhigh ownership audit.
**Commits:** this source commit, based on .56 `8ee111a` and delivered PR8 `faa7160`.

**Changed**
- .57/code73 preserves inconsistent imported lab panels and withholds all their
  results from snapshot/table/trend/timeline. Healthy reflag continues; real
  SQL/history errors still roll back the full pass. Counts/short conditional
  notices distinguish withheld data from an empty/photo-only panel.
- Keep raw editor ownership refusal. Reload validates the new basis before
  reset and requires acknowledged draft flush. Strip the read projection from
  stored delete CAS. Existing indexes bound candidate ownership-count reads.
- Record completed .56 native seven-kind restore/history pages and independent
  whole-archive comparisons/artifacts. No dependency, route, migration, permission
  or backup format change; unrelated WIP remains untouched.

**Verified**
- Resumed .56 check:175 suites/2,607 tests. Three new real-SQLite regressions
  fail before the fix and pass after it. Focused integrated checks:165/9 suites;
  corrected UI/startup:70/5. Final full check:177 suites/2,625 app tests in211.156s,
  five workflow tests and typecheck/lint/format without warnings; no new migration.
- .56 source8ee native: all seven restores; trash20/5;40 star edits; history
 20/20/15. Independent old/current archives retain full prior rows,55 typed
  versions and34 media hashes. Both actual APKs inspect correctly; owned read-only
  emulator shutdown preserves both base hashes. See validation-0.11.56.

**Not verified**
- New .57 native/whole-archive/owner artifact and exact pushed-head hosted CI.
- Physical phone/IME/clinical review, full timed40-patient shift, provider/power/
  interruption acceptance. .56 native evidence does not accept .57.

**Open threads**
- Freeze .57, build/inspect x86 QA, restore a synthetic mixed-owner archive,
  accept healthy access/owner warnings/refused editor/cold start, and independently
  compare the exported full state. Then inspect owner arm64 and exact-head CI.
- Rich text, remaining trash kinds, complete follow-up and other gates remain
  in IMPLEMENTATION. The phone is not the only remaining work.

**Gotchas**
- Foreign keys validate existence, not value/panel ownership. Do not silently
  reparent, normalize, hard-delete or filter the raw editor basis into a clean form.
- A derived ownership marker is not a stored CAS field. Reflag skips explicit
  ownership defects only; never swallow arbitrary SQL/history failure.

## 2026-10-11 — Preserve clinical corrections and restore seven record kinds

**Agent:** GPT-6 via Codex; primary integration/verification with a reused backend reviewer.
**Commits:** this source commit, based on delivered PR8 `faa7160`.

**Changed**
- Add immutable clinical snapshots for ten record kinds and audited recovery for
  seven clinical tombstones. Keep bounded Corrections/trash views in existing
  screens. Restore old encounters as historical/inactive; retain separately
  deleted children and original patient/episode ownership. Version .56/code72.
- Guard full SQLite restore basis, lossy imported numeric/boolean/date rows,
  required audit/history rollback, retained read failures and old dataset dialogs.
  Two additive migrations; no dependency, permission, route or backup format change.

**Verified**
- Baseline .55 check passes 171 suites/2,474 tests. First integrated check passes
  175 suites/2,597 app tests and five workflow tests; three import warnings were
  then corrected. Imported-value/date guard focused tests pass 117 tests/3 suites
  and typecheck. A full follow-up caught an overbroad INTEGER-affinity guard
  blocking fractional glucose; corrected with explicit history/unit regressions.
  Corrected full check passes 175 suites/2,607 app tests (202.822s), five
  workflow tests and typecheck/lint/format without warnings. Focused glucose/
  history/form coverage passes 75 tests in four suites (16.324s).
- Older frozen .55 input diagnostics reproduce native stale-event injection
  failures for long ASCII batches; accepted prefixes survive cold recovery.
  Raw reports and unchanged AVD base hashes are retained privately.

**Not verified**
- New .56 native UI/whole-state archive acceptance, APK inspection, hosted CI
  and physical phone. Prior-source native acceptance does not accept .56.

**Open threads**
- Freeze only after the final full check; build/inspect x86 QA bytes, run the
  seven-kind restore/history matrix and independent whole-archive comparisons,
  then build/inspect owner arm64 bytes and check the exact pushed CI head.
- Rich text, remaining trash kinds, full timed 40-patient shift, complete
  follow-up/provider/interruption/physical acceptance remain in IMPLEMENTATION.
  The original short .55 input mismatch and older focus ANR remain unresolved.

**Gotchas**
- A zero-exit `adb input text` command can drop stale native key events. Observe
  exact EditText contents; do not reinterpret a missing injected suffix as an
  app autosave loss, or use later exact input as a causal explanation.
- History is a typed clinical snapshot; unsupported imported INTEGER/boolean/
  timestamp rows are refused intact. REAL lab doubles retain original raw text.

## 2026-10-11 — Deliver five-form recovery with complete native state witnesses

**Agent:** GPT-6 via Codex; primary verification, no additional delegation.
**Commits:** application `bab597f` + `948883a`; evidence in this commit.

**Changed**
- Record exact-source .55 recovery, rejection, publication/retrieval and old
  backup replacement in validation-0.11.55. Update current execution/review gates.
- Push/attach incremental draft PR8 against PR7. Prior PR1–7 heads, bases and
  draft states are unchanged; no existing PR is merged. Unrelated untracked
  audit documents remain untouched and uncommitted.

**Verified**
- Full corrected source check passes 171 suites/2,474 app tests (221.402s),
  five workflow checks and typecheck/lint/format. Normal source push repeats
  the full check successfully (174.928s), without warnings or bypass.
- Frozen 948883a inspected/installed x86_64 bytes match. Actual cold recovery,
  invalid-date/partial-line refusal, five publications and list retrieval pass.
  Independent authenticated archives preserve every prior field in 50 application
  tables, 4,117 prior rows and 34 media hashes; all intended additions are checked.
- Old-backup replacement retains original credential words read-only and exactly
  restores the prior application state, without stale publication. Checked
  PID 10736 survives; no fatal is observed for that process. Owned-emulator
  shutdown preserves both original base hashes. Full details/hashes in the report.
- Owner arm64-only .55/code71 APK built/inspected from 948883a: same signer,
  actual version/ABI/essential JNI; SHA256 cb9f38f7…70f56c27. Not run on a phone.

**Not verified**
- Earlier synthetic typing mismatch under host native-build load remains
  unexplained. Exact later input is not a root-cause result or pressure acceptance.
- No physical phone, every-keystroke power-loss guarantee, full timed 40-patient
  shift or completion of history/trash/rich-text and broader IMPLEMENTATION gates.

**Open threads**
- Prioritize native input/IME/event-time/pressure diagnosis, then remaining
  integrity and everyday-workflow gates in IMPLEMENTATION. Phone is not the sole
  remaining work. Hosted status is linked from PR8; verify its exact current SHA.

**Gotchas**
- Some native attempts fail in the observer: repeated/flattened labels, disabled
  but readable inputs, scroll direction and assumed deep-link destinations.
  Correct these with fresh XML/bounds; do not count failed attempts as app passes.
- Raw fixtures start on intermediate bab597f; final 948883a recovery/publication/
  replacement witnesses are separate. Neither the intermediate APK nor older
  CI accepts a newer source. Later documentation leaves the tested app unchanged.

---

## 2026-10-10 — Match notebook selectors to the retained form lock

**Agent:** GPT-6 via Codex; primary integration, no additional delegation.
**Commits:** implementation in this commit; remaining-form parent `bab597f`.

**Changed**
- Pass the existing editing lock to both knowledge specialty selectors,
  including their clear controls and accessibility state. No new workflow.
- Extend mounted completion, dataset-replacement and read-retry checks.

**Verified**
- Six assertions fail on the parent source (10.672s): locked selectors still
  present as enabled. Corrected full root check passes 171 suites/2,474 app
  tests (221.402s), five workflow checks, typecheck/lint/format without warnings.
- Intermediate bab597f native recovery passes for all five new raw forms after
  actual process death. Independently authenticated archives retain all 4,117
  prior rows in 50 application tables and 34 media hashes, plus the intended
  raw drafts and one explicitly created parent fixture. No domain publication.

**Not verified**
- This newer source still needs its own frozen native publication/replacement
  and owner artifact. Intermediate native results do not accept the change.
- A native synthetic typing attempt produced two characters instead of the
  requested string; a later idle retry matches. Cause remains unestablished.
- No physical phone or full 40-patient shift; IMPLEMENTATION gates remain open.

**Open threads**
- Freeze, build, inspect and accept this source, then deliver an incremental
  draft PR against PR7. Keep the input/IME/pressure diagnostic gate explicit.

**Gotchas**
- Empty Android EditText exposes its hint, and flattened columns require actual
  label/bounds association. These observer defects do not explain the typing
  mismatch. A first System UI ANR was observed and explicitly acknowledged.
- Avoid needless app-clean for JS-only rebuilds; inspect actual ABI/JNI before
  installation and clean/rebuild only when inspection shows it is necessary.

---

## 2026-10-10 — Recover the remaining notebook forms without a new workflow

**Agent:** GPT-6 via Codex; two authorized GPT-6.1 Sol extra-high agents
implement knowledge/place ports; primary owns vault, integration and verification.
**Commits:** implementation in this commit; delivered parent PR7 `3d458ab`.

**Changed**
- Connect specialty profile, prescription, place, extension and credential to
  the existing raw document/recovery/publication engine and feature lists.
- Keep exact partial input, secret whitespace and invalid expiry separate from
  published records. Refuse dropping a partial prescription line on Save.
- Commit complete-basis comparison, feature/index writes, receipt/retirement
  and required audit together. Explicit secret clear/replacement clears legacy
  cipher/nonce; unrelated edits preserve them and unchanged expiry milliseconds.
- Preserve original references, dataset/focus and native parents, including
  children first mounted after replacement. Invalid imported ratings remain
  editable until explicitly corrected. No new dependency/route/permission/SQL.

**Verified**
- Pre-change vault probes reproduce absent raw recovery and secret resurrection.
  Integration probes reproduce two late-child labels and an uneditable rating;
  corrected focused tests pass. Final root check passes 171 suites/2,474 app
  tests (203.895s) and five workflow checks, without lint/act warnings.
- Schema regeneration reports no changes; scoped version/lock edits checked.

**Not verified**
- Frozen .55 native recovery/publication/restore and owner artifact are pending
  at this source checkpoint; .54 evidence does not accept the new source.
- No physical phone, every-keystroke power guarantee, full timed 40-patient shift
  or completion of history/trash/rich-text and other IMPLEMENTATION gates.

**Open threads**
- Freeze this source, test actual Android/complete authenticated archives, then
  build/inspect the owner arm64 APK and deliver an incremental draft PR against PR7.
- Continue the other priority gates; phone testing is not the only remaining work.

**Gotchas**
- Do not initialize retained labels from replacement rows on a late child mount.
  Raw codecs must retain invalid finite imported ratings; publication validates.
- Keep all tracked files and HEAD unchanged during native builds. QA x86_64
  artifacts stay private; no real credential or private fixture enters the repo.

---

## 2026-10-10 — Deliver reviewed .54 evidence with exact hosted checks

**Agent:** GPT-6 via Codex; primary verification, no new delegation.
**Commits:** app `d69163d`, native evidence `d403933`; delivery docs in this commit.

**Changed**
- Push/attach incremental draft PR7 against PR6 and record exact source CI.
  Both PRs remain drafts/unmerged. APK/application attribution stays d69163d.

**Verified**
- Normal push hook full check:166 suites/2,388 app tests (156.044s), five workflow
  checks, no act warnings. Exact d403933 CI38034525674 succeeds in every step,
  including schema regeneration and Android bundle. PR1–5 heads are unchanged.
- .54 owner APK rehash matches inspected SHA256 5ce4ca6c…f5824653; details and
  complete native/archive/negative-probe evidence are in validation-0.11.54.

**Not verified**
- No physical phone, power-loss or full 40-patient timings; five other manual
  forms plus history/trash, rich text and other IMPLEMENTATION gates remain.
- This documentation-only delivery triggers its own CI; live checks are on PR7.

**Open threads**
- Continue D05: specialty profile, prescription, place, extension and credential.
  Then the other priority gates. The phone is not the only remaining work.
- Senior review can compare PR7 to delivered e68e6a4 without rereading all PR6.

**Gotchas**
- Fresh HEAD/CI metadata is required; never attribute parent CI or an older APK
  to a newer app source. New documentation does not change the frozen app bytes.

---

## 2026-10-10 — Accept the frozen .54 Kardex recovery and owner APK

**Agent:** GPT-6 via Codex; primary verification, no new delegation.
**Commits:** application `d69163d`; evidence in this commit; parent PR6 `e68e6a4`.

**Changed**
- Record bounded native recovery, publication/replacement and complete-state
  acceptance in validation-0.11.54. Update the execution/review checkpoint.
- Correct CI trigger wording only: pushes to main and all PRs; behavior unchanged.

**Verified**
- Full source check: 166 suites/2,388 app tests and five workflow checks; unchanged SQL.
- Frozen actual x86_64 installed bytes match. Cold PID4146 ->7706 recovers exact
  name/dose/spaced notes/invalid date without clinical publication. Invalid Save
  refuses; separate corrected Save retains PID7706 and publishes once.
- Complete authenticated exports: all50 application tables and34 media hashes
  exact for upgrade4,117, fixture4,119, raw4,120, published4,121 and replacement4,119
  intended rows. Integrity/FKs clean. Native old input/allergy remain read-only
  across replacement and Save stays disabled. Original AVD base hashes unchanged.
- Signed arm64-only owner APK 0.11.54/code70:53,415,455bytes;
  SHA256 `5ce4ca6c7f2fa4c1b11298ed7c4435ef5caaf6c42c7e04fe00670040f5824653`.

**Not verified**
- Exact hosted CI for this incremental branch is pending; older CI is not substituted.
- No physical phone, every-keystroke power durability or full pressure/40-patient timings.
- Five other manual forms, clinical history/trash, rich text and other ledger gates remain.

**Open threads**
- Push this checked continuation and create/attach a draft PR against PR6; inspect its CI.
- Continue D05's five remaining forms and the other priority gates; not only phone tests.

**Gotchas**
- System UI ANR/instrumentation timeout and private selector/RTL-clear failures
  precede successful native witnesses; see report. Read-only controls require
  geometry assertions, not actionable selectors. Generated dex lock is an
  environment failure; no source/data/shared ADB deletion. Keep builds frozen.

---

## 2026-10-10 — Recover unfinished Kardex input in its original clinical context

**Agent:** GPT-6 via Codex; primary implementation/verification, no new delegation.
**Commits:** implementation in this commit; parent PR6 `e68e6a4`.

**Changed**
- Extend the existing raw lifecycle with an explicit immutable parent key.
  Order uses patient/episode, including null and imported empty keys; notebook
  scope keys stay unchanged. No new SQL migration, route, dependency or permission.
- Preserve exact partial text/invalid date input before publication. Original
  record basis/revision, synchronous domain write, retirement/receipt/audit commit
  together. Conflict adoption remains separate from clinical Save.
- Keep recovery links in the existing Kardex and reset only read-only pager state
  across patient/dataset changes. Keep original form/allergy/focus/removal ownership.

**Verified**
- Delivered parent `e68e6a4` CI38029238968 succeeds, including migrations/bundle.
- Pre-change UI probe fails: unfinished text produces no raw draft (3.721s).
- Three focused suites pass 49 tests in 9.202s without act warnings, covering raw
  lifecycle, original context, conflicts, rollback, late callbacks and paging.
- Full `npm run check` green: 166 suites/2,388 app tests (155.608s) and five
  workflow tests; no act warnings. Includes late-child original-allergy regression.
- Migration regeneration reports no schema changes; version edits are scoped.

**Not verified**
- Exact hosted CI, new native recovery and inspected .54 APK remain pending
  here. Older .53 APK/native results do not accept this source.
- No physical phone, complete pressure/40-patient performance or all product gates.

**Open threads**
- Freeze this checked source for native process-death/publication,
  complete authenticated-state comparison and owner APK inspection.
- Submit this incremental continuation against PR6 for clear senior review.
- Five other raw forms plus the other IMPLEMENTATION gates remain; not only phone.

**Gotchas**
- Original null must never resolve to a later admission. No fresh dataset token in
  old callbacks. Use replacement.committed/release, and run React notifications
  inside act when testing. Close saves raw input; deletion is a separate confirmation.

---

## 2026-10-10 — Verify the delivered .53 branch on GitHub

**Agent:** GPT-6 via Codex; primary verification, no new delegation.
**Commits:** application `e357dbf`; native evidence `5fe3c14`; this delivery checkpoint.

**Changed**
- Record the actual normal push and exact hosted result. Refresh PR6's review
  scope with the .51 recovery, .52 original context and .53 discharge corrections.
- No application, schema, dependency, permission or artifact change.

**Verified**
- Normal pre-push check: 164 suites/2,359 app tests and five workflow tests,
  152.393 Jest seconds; clean typecheck/lint/formatting.
- Exact `5fe3c14` CI38028660734 succeeds, including migration regeneration and
  Android bundling. Local and remote branch heads match at that checkpoint.
- Application-tree diff from frozen `e357dbf` is empty. Rehashed owner .53 APK
  matches the full SHA-256 in validation-0.11.53; native evidence stays source-bound.

**Not verified**
- No physical phone, complete 40-patient pressure test or remaining product gates.
- A later documentation/source head needs its own hosted check; follow PR6 checks.

**Open threads**
- Finish original-context raw recovery for the six manual forms, starting with
  Kardex. Keep patient/episode context explicit, including null and imported keys.
- The phone is not the sole remaining work. Use IMPLEMENTATION's acceptance gates.

**Gotchas**
- Do not relabel earlier native evidence or an earlier CI run as a later-source pass.

---

## 2026-10-10 — Verify native discharge scope and deliver the inspected .53 owner APK

**Agent:** GPT-6 via Codex; primary verification, no new delegation.
**Commits:** applicatione357dbf; this evidence/documentation checkpoint.

**Changed**
- Record final-source native/whole-state/artifact evidence and refresh the live
  ledger/review guide. No further application/dependency/schema/permission change.

**Verified**
- Frozen source check:164 suites/2,359 app tests plus five workflows; clean
  typecheck/lint/formatting, no act warnings. Actual code/tests are in e357dbf.
- Inspected x86 package installed in place; pulled bytes match. Independent
  full exports preserve4,117 prior rows/34 media hashes and exactly match the
  imported4,129 rows. Actual two-order preview/Save produces4,130 intended rows:
  only owned orders end, one receipt retires, all other fields/media stay exact.
- PID4550 remains; no app fatal/ANR observed in checked buffers. Original AVD
  QCOW2 hashes match after owned read-only processes are closed.
- Owner .53/code69 arm64 APK built and inspected from e357dbf,53,407,807 bytes,
  SHA76aabc45a2f362261b0c58604a7e8782cf2034d7d11a682d5c0578ba899c6108.
  Package, established signer and essential JNI pass. See validation-0.11.53.

**Not verified**
- Hosted final-branch CI awaits the normal push. No physical phone run.
- Earlier .52 retained-form restore evidence remains on its own source; broad
  40-patient timings, pressure/low-space/provider/power and product gates remain.

**Open threads**
- Push normally, verify final-head CI and update the existing draft PR6.
- Finish original-context raw recovery for the six manual forms and the other
  P0/product gates in IMPLEMENTATION; phone testing is not the sole remaining work.

**Gotchas**
- System UI cold-start ANR and a wrong plural route/PID-constant mistake are
  observer/environment failures, not app passes. Corrected native tests complete.
- Emu kill acknowledges but leaves the owned processes running; verify exact
  SDK/AVD/port/read-only ownership before stopping only those processes.
- Never edit source while building or relabel an older APK as the final source.

---

## 2026-10-10 — Keep discharge order reads and changes in their original clinical scope

**Agent:** GPT-6 via Codex; primary implementation/verification, no new delegation.
**Commits:** this .53/code69 read correction after .52 evidence706345c.

**Changed**
- Only null requests standing orders alone. An explicit empty imported episode
  includes its episode orders in the discharge preview without including a later
  episode or deleted order. No ID repair, UI/schema/dependency/permission change.
- Ending orders also requires the episode's patient: an inconsistent imported
  cross-patient link cannot change another patient's active/held order.
- Scoped version metadata changes keep the earlier inspected .52 APK separate.

**Verified**
- A migrated-SQLite pre-fix probe fails: an explicit empty episode omits its order.
- Three new regression cases exercise historical/empty/null scopes and retained
  rows; five context/mutation/record/read-failure/editor suites pass178 cases
  in29.655 seconds without act warnings.
- Two migrated-SQLite probes reproduce foreign active/held completion before
  the additional guard. Two retained-row regressions cover the correction.
- Initial read-only full check passes164 suites/2,357 app tests plus five
  workflows in156.441 Jest seconds. The separate final check including the
  mutation guard passes164 suites/2,359 app tests plus five workflows in157.338
  Jest seconds, with clean typecheck/lint/formatting and no act warnings.

**Not verified**
- .53 hosted checks and native/artifact acceptance await the frozen source.
  .52 evidence does not silently become evidence for this changed read.
- Physical phone and broader product/pressure/recovery gates remain open.

**Open threads**
- Finish .53 source/native/artifact checks, then push normally and update PR6.
- Six manual forms still need raw recovery. Follow IMPLEMENTATION's P0 order.

**Gotchas**
- Never use truthiness to distinguish an explicit SQLite text key from null.
- Keep .52 artifacts/hashes and the failed pre-fix probe attached to their source.

---

## 2026-10-10 — Verify the final Kardex guard on Android and inspect its owner APK

**Agent:** GPT-6 via Codex; primary verification, no new delegation.
**Commits:** application41a592b; this evidence/documentation checkpoint.

**Changed**
- Record final-source native/whole-archive/artifact evidence, refresh the current
  ledger/reviewer entry points and reconcile the architecture's old creation note.
  No further application, dependency, schema, permission or backup-format change.

**Verified**
- Source41a592b full check:164 suites/2,354 app tests plus five workflows;
  typecheck/lint/formatting pass without act warnings.
- Its inspected x86 APK is installed in place. Independent authenticated exports
  preserve all4,117 prior rows and34 media hashes, confirm both original order
  associations after later admissions and exactly match4,120 replacement rows.
- Actual restore retains old form words/allergy, shows stale notice and disables
  native input/publication; no app fatal/ANR observed in the retained PID2640 buffers.
  Owned read-only emulator shuts down with original QCOW2 hashes unchanged.
- Owner arm64 .52/code68 APK built/inspected from41a592b:53,407,775 bytes,
  SHA64f29b361a38b69ed32581d4ad92165b62dac65f54a7ee0d6cf16061731d1a68.
  Package, established signer and essential JNI pass. Details: validation-0.11.52.

**Not verified**
- Hosted CI for this final branch checkpoint awaits the normal push.
- Physical phone, complete40-patient native timings, low-space/provider/power
  interruptions and broader product acceptance; six manual forms still need recovery.

**Open threads**
- Push normally, verify final-head CI and refresh the existing draft PR6 description.
- Finish D05 original-context raw recovery, then the other P0/product gates in
  IMPLEMENTATION; phone testing is not the sole remaining work.

**Gotchas**
- Initial owner packaging fails without a lower cause. Diagnostic incremental
  package retry and normal APK build succeed with source unchanged; cause remains
  unestablished. Do not claim a cache/memory fix or substitute the older66dda88 APK.
- Every archive comparison checks all intended rows/media, not counts or sampling.

---

## 2026-10-10 — Close an imported empty-episode ownership bypass

**Agent:** GPT-6 via Codex; primary implementation/verification, no new delegation.
**Commits:** this guard checkpoint after66dda88.

**Changed**
- Only null means an order has no episode. A stored empty-string reference now
  receives the same live patient/episode check for create/edit/status/delete.
  No rekeying, schema/dependency/route/permission/crypto change or added UI.

**Verified**
- Two real migrated-SQLite probes fail before correction: a foreign/deleted
  empty episode permits an order. Ten regression cases cover these references,
  a missing reference, a valid owned reference and unchanged order/audit on refusal.
- Three suites/96 tests pass in15.920 seconds without act warnings.
- Full check passes164 suites/2,354 app tests plus five workflows in166.189
  Jest seconds; typecheck/lint/formatting are green with no act warnings.
- Earlier frozen66dda88 native publication/restore, full archive comparisons
  and inspected x86/owner arm64 APKs pass; exact sources/hashes and observer
  failures are documented in validation-0.11.52. Original AVD images are exact.

**Not verified**
- Final guard hosted CI/native replay/owner artifact remain pending.
  The66dda88 witnesses do not silently become evidence for changed source.
- Physical-phone and broader product/release acceptance remain open.

**Open threads**
- Freeze this guard; build/inspect its own artifacts and
  repeat native context/restore acceptance before the final normal push.
- Six manual forms still need durable raw recovery. See IMPLEMENTATION.

**Gotchas**
- An empty imported SQLite text key is not absence. Preserve null explicitly.
- Do not edit source during native builds, or infer success from a button tap;
  independently compare the authenticated output database and media.

---

## 2026-10-10 — Keep new Kardex orders with their original episode/dataset

**Agent:** GPT-6 via Codex; primary implementation and verification, no new delegation.
**Commits:** this .52/code68 source checkpoint after .51 evidence7219d48.

**Changed**
- New manual order forms capture their original active episode, including null,
  before typing; final insertion checks live patient/original episode ownership
  in its synchronous transaction. Later admission does not redirect the order.
- An old form cannot display replacement-dataset allergies beside old input.
  Same-dataset allergy corrections remain live. Native parents remain mounted.
- No schema/dependency/route/permission/crypto change. Scoped version edits only.

**Verified**
- Two real mounted regressions fail before the episode fix; a separate actual
  same-ID database restore exposes mixed allergy display before correction.
- Full check passes164 suites/2,344 app tests and five workflows in162.109 Jest
  seconds. Typecheck/lint/formatting pass. The new test notification act warning
  is corrected; both allergy cases pass cleanly afterward. Schema generation
  reports no changes. Context, foreign/deleted ownership and original generation
  are covered by migrated real SQLite and actual form handlers.

**Not verified**
- .52 hosted CI, native UI/archive acceptance and owner APK remain pending.
  .51 native/APK evidence from a541ce5 does not witness the new .52 source.
  No physical phone acceptance.

**Open threads**
- Freeze .52; inspect/install the x86 bytes, witness original null/old episode
  through a later native admission and retained context after actual restore.
  Compare complete independent exports, then build/inspect owner arm64.
- All six manual forms still need raw recovery. This boundary correction does
  not implement that or permanent clinical history/trash. Follow IMPLEMENTATION.

**Gotchas**
- New order creation uses active-only context, not the latest closed encounter.
  Null is a captured association, never a nullish fallback to a later admission.
- Full-check ref-render lint and app.json formatting failures were repaired,
  not ignored. Preserve React act boundaries when replacing a mounted dataset.

---

## 2026-10-10 — Witness .51 raw recovery, full archives and owner APK

**Agent:** GPT-6 via Codex; primary native validation, no new delegation.
**Commits:** application a541ce5 following d1c0a5f; this evidence checkpoint.

**Changed**
- Record exact-source native recovery/conflict/archived-reference witnesses and
  independent whole-archive comparisons. Build and inspect owner arm64 .51/code67.
- Replace chronological detail in the current execution/review guides with the
  live checkpoint and focused review paths; historical handoffs/reports remain.

**Verified**
- Normal push hook passes163 suites/2,329 app tests and five workflows without
  warnings; exact-head a541ce5 CI38013693701 succeeds.
- Actual in-place x86 upgrade matches the inspected/installed APK. Acknowledged
  untitled whitespace and invalid-date raw forms survive process-stop/cold reopen.
  Archived links/time precision, tied-draft selection, future raw refusal and
  explicit adoption before separate Save pass their native witnesses.
- Independent authenticated upgrade comparison preserves4,117 original rows;
  adopted/final action exports match4,141 intended rows/50 tables/34 media.
  Original read-only AVD userdata/key hashes match after acknowledged shutdown.
- Frozen owner APK succeeds in8 minutes; actual .51/code67, arm64-only ABI,
  essential JNI and unchanged owner certificate are inspected. Artifact hashes
  and observer failures are in validation-0.11.51.

**Not verified**
- Physical-phone camera/audio/Doze/provider/power/second-device behavior,
  full40-patient performance/pressure and wider product/clinical gates.
  Native future-document clipboard copying is not witnessed.

**Open threads**
- D05 has six manual forms. First protect new Kardex's original active episode
  including null; its current publisher resolves a later active episode at Save.
  That containment is separate from implementing recoverable order drafts.
- Complete remaining integrity/product gates in IMPLEMENTATION. No crash-free
  or only-phone-testing claim is supported by this bounded milestone.

**Gotchas**
- Cold AVD System UI/input-service ANRs are distinct from observed MedOS actions.
  Early empty UI trees, flattened labels, one wrong harness deep link and exact
  paste mismatch refused acceptance until actual visible content matched.
- ABI switches require generated app build clean; never erase app data.

---

## 2026-10-10 — Preserve archived teaching links during topic correction

**Agent:** GPT-6 via Codex; primary implementation and verification, no delegation.
**Commits:** this correction checkpoint, following pilot `d1c0a5f` on PR6.

**Changed**
- Editing an old topic may retain its original archived teacher/specialty.
  Names remain searchable and visible with an archived label; archived rows
  are not new picker choices. A newly selected unavailable reference still
  refuses publication atomically. No dependency, schema or route change.

**Verified**
- A real-SQLite regression fails before the correction. All51 focused SQL/
  mounted cases pass afterward, including four new regression cases.
- Full `npm run check` passes163 suites/2,329 app tests and five workflows.
  An import-order warning in the added test is corrected afterward and checked
  with scoped lint. Regeneration reports no schema changes.
- Pilot `d1c0a5f` is pushed through the normal full-check hook, attached as
  draft PR6 and passes exact-head CI38011864223. Its frozen x86 build succeeds.

**Not verified**
- Hosted CI and native acceptance of this correction are pending.
  The older x86 build cannot witness this new source. No physical phone run.

**Open threads**
- Freeze the corrected source, rebuild x86, inspect/install actual bytes, then
  witness raw recovery and independent archive preservation before owner arm64.
- D05 still has six other manual forms; the wider IMPLEMENTATION gates remain.

**Gotchas**
- Availability rules for newly selected references must not erase historical
  relationships or block unrelated body corrections. Read only the selected
  historical rows and match their IDs while a reactive query changes scope.

---

## 2026-10-10 — Pilot shared raw recovery in idea and teaching-topic forms

**Agent:** GPT-6 via Codex; primary implementation and verification, no new delegation.
**Commits:** this source checkpoint; branch `codex/workspace-form-recovery`, base `2dcd60b`.

**Changed**
- .51/code67 connects one bounded shared raw lifecycle to the existing idea/topic
  routes. Feature codecs/publishers retain exact input and original context;
  complete-basis/revision CAS and explicit review protect newer corrections.
- Publication, retirement, replay receipt and id-only audit commit together.
  Raw adoption requires separate Save. Unsupported bodies stay copyable;
  old archives without the additive0029 table still restore. Frozen crypto
  and existing clinical draft stores are untouched.
- Three short, paged unfinished links stay in each existing notebook. Read
  errors retain input/retry. Native header/screen parents and removal guards
  remain mounted; late acknowledgments close only their originating focus.
  No new dependency, permission or route.

**Verified**
- Fresh repaired baseline passes161 suites/2,275 app tests plus five workflows,
  including the then-untracked20 codec cases. Three mounted regressions fail
  before connection and pass afterward. The prior125 focused cases pass.
- Targeted lifecycle/boundary checks pass46 cases. Final `npm run check`
  passes163 suites/2,325 app tests and five workflows; typecheck/lint/both
  formatting checks are clean. This includes the later foreign-document
  loading regression and selectable-raw assertion.
- Regeneration reports no schema changes and preserves the exact bundled
  migration file hashes. Older migrations and archive/KDF rules are unchanged.
- .50 final-head `2dcd60b` CI38007035821 succeeds. Existing PR1–5 heads are
  unchanged. New pilot source is not yet pushed or validated by hosted CI.

**Not verified**
- Exact-source native/UI/archive acceptance, hosted CI and .51 APK.
  The inspected owner artifact remains .50. No physical phone acceptance.

**Open threads**
- Push this pilot normally and inspect exact-head CI.
  Freeze before building the inspected x86 native witness, then owner arm64.
- D05 has six other manual forms; the null-parent workspace pilot must not
  silently become a clinical-order port. Other IMPLEMENTATION gates remain.

**Gotchas**
- The first new full check stopped only on formatting of our added restore
  cases; that file is corrected. Targeted lint also exposed unused raw-date
  destructuring and a lazy-initializer ref callback; both are corrected.
- Mounted observer failures from reading a renderer before act committed were
  fixed in the harness; do not describe them as application crashes. Full
  checks, native builds and native acceptance remain serialized.

---

## 2026-10-10 — Validate .50 recovery/deck and inspect the owner APK

**Agent:** GPT-6 via Codex; primary native validation and integration.
**Commits:** application `1915ee5`, preceding `5cea420`; this evidence checkpoint.

**Changed**
- Record actual .50 note recovery, short Today previews, recovery pages,
  independent whole-archive comparisons and acknowledged cold cleanup in
  validation-0.11.50. Update current gates without rewriting earlier evidence.
- Build the same frozen source as the owner-signed arm64 .50/code66 candidate
  in `dist/`. The x86 QA packages remain private. No new dependency or permission.

**Verified**
- Exact application source passes160 suites/2,255 app tests plus five workflows;
  typecheck/lint/formatting are clean, regeneration has no schema changes.
- Actual x86 install matches inspected bytes. Adoption does not publish until
  separate Save; outpatient null, invalid raw date and acknowledged voice survive.
  Independent final exports match4,136 intended rows/34 media across49 tables.
- Native three-preview/three-page/oldest-editor/collapse witness preserves all
  4,178 fixture rows/34 media. Ten due previews open the actual matching40-row
  scope. Acknowledged base restore, then explicit stop/cold export, preserves
  the original4,117 rows/34 media with only three additive draft defaults.
- Owner APK build and actual ABI/package/version/certificate/essential-library
  inspection pass. Exact hashes and native warnings are in the validation report.
  Fresh PR inventory finds1–5 unchanged. Exact final-head CI is pending here.

**Not verified**
- No physical-phone installation, audible recording/playback, camera, alarms/
  Doze/reboot or second-device recovery. No full40-patient timing/pressure or
  interrupted swap/power/provider/low-space acceptance; product gates remain.

**Open threads**
- Push normally and inspect exact-head hosted CI; retain its source boundary.
- Continue D05: eight raw forms remain. Pilot a bounded shared lifecycle for
  idea/topic with feature-owned codecs/publishers; preserve invalid raw fields,
  original context, CAS/conflict review, dataset and navigation ownership.
- Complete permanent clinical correction history, appropriate trash, rich text,
  follow-up/shift flow and validated clinical tools in IMPLEMENTATION.
- Measure restore/KDF phases and target-device costs before optimizing frozen
  crypto; cleanup takes465 observer-inclusive seconds. Investigate modal/audio
  nonfatal warnings and the remaining native/phone acceptance gates.

**Gotchas**
- Deep links retain Today scroll; use fresh reverse scrolling to find recovery.
  Long restore exceeds the initial observer; wait for actual completion and tap
  its acknowledgment before stopping/reinstalling. Do not guess cached bounds.
- Full checks, native builds and UI acceptance were serialized. Completed owned
  QA AVD is closed after acknowledged cleanup; do not drive unrelated emulators.

---

## 2026-10-10 — Keep Today recovery and due work reachable during long shifts

**Agent:** GPT-6 via Codex; primary implementation and verification.
**Commits:** this source checkpoint; preceding `5cea420`.

**Changed**
- Native .50 testing exposed all 40 scheduled patient tasks above unfinished
  recovery. Today now shows ten due tasks with the exact matching total and a
  link to the existing task list; unfinished recovery follows the summary tiles
  with three previews and one in-place action for the existing 20-card pages.
- Preview, full-list scope and count share one predicate: open scheduled work
  due by day end for live patients. Explicit priority precedes deadline. The
  existing list supports search, status, global/all/due scope and loading more.
- Filter changes replace only the read results, preventing stale checkboxes
  from claiming a new scope. Native screen/header parents remain mounted.
  No dependency, schema, new route or version bump; this remains .50/code66.

**Verified**
- Four mounted-component regressions fail before their fixes. After correction,
  81 focused cases pass, including migrated SQLite, inclusive deadline,
  priority, preview/count equality, full-list paging, scope switching, search
  and collapsing an older recovery page back to the newest three cards.
- Final `npm run check` passes 160 suites/2,255 application tests and five
  workflows, with typecheck/lint/both formatting checks clean and no warnings.
  Regeneration reports no schema changes. Exact-source native/hosted witnesses
  are pending at this checkpoint.
- Prior `a674921` hosted CI succeeds. Frozen `5cea420` x86 package builds,
  passes native inspection and is installed in place with matching pulled bytes.
  Independent .49-to-.50 export preserves 4,117 original rows/34 media, with
  only the three additive raw-draft defaults. Two native adoption stages
  independently preserve the clinical row until separate publication.

**Not verified**
- The Today fix is not in that prior QA APK. Final voice recovery, whole post-
  action archive and acknowledged restore/cold cleanup remain pending.
- No owner arm64 APK/phone, complete shift timing, pressure/power/provider or
  second-device acceptance. `dist/` remains .39; other product gates remain open.

**Open threads**
- Freeze/build/inspect this source, compare actual exports before/after its
  install, finish the voice-only card/publication and restore/cold cleanup.
- Record exact artifacts and full checks in validation-0.11.50, push normally
  and inspect exact-head CI. Continue the remaining IMPLEMENTATION gates.

---

## 2026-10-10 — Make older unfinished drafts reachable without growing Today

**Agent:** GPT-6 via Codex; primary implementation and verification.
**Commits:** this source checkpoint; preceding `a674921`.

**Changed**
- Reproduced the20-draft discovery ceiling in the actual mounted component.
  Recovery now has20-card replaceable pages in its existing section. Stable
  updated-time/ID cursors handle tied times and retired anchors; an emptied
  older page retains its Newer action. No new route or dependency.
- Only the read page remounts. Today/native headers and editing scopes remain
  intact. Read failures disable paging, and page size is not a claimed total.

**Verified**
- Before the fix, both older-page regressions fail at the missing action.
  After correction,63 migrated-SQLite/mounted-component cases pass, including
  all41 tied drafts across three bounded pages, exact final-draft selection,
  return navigation and retired cursor/empty-page recovery.
- Current typecheck and focused lint pass without warnings; changed files
  pass root formatting and `git diff --check`.
- Preceding `a674921` full pre-push checks pass159 suites/2,248 application
  tests and five workflows without warnings. The new source needs its final
  full check and hosted CI; the focused total is not a substitute.

**Not verified**
- This pagination and .50 native acceptance are pending at this checkpoint.
  No owner arm64 APK/phone, full-shift timing, pressure/power/provider or
  second-device recovery acceptance. `dist/` remains .39.

**Open threads**
- Freeze/build/inspect the current x86 candidate, then finish the .50 native
  upgrade, conflict-adoption/publication, outpatient/date/voice recovery and
  acknowledged base restore/cold export with independent whole-archive checks.
- Run the final full check, record exact artifacts/CI and push all checkpoints.
  Follow the remaining product gates in `IMPLEMENTATION.md`.

---

## 2026-10-10 — Keep acknowledged voice visible in unfinished notes

**Agent:** GPT-6 via Codex; primary implementation and verification.
**Commits:** this source checkpoint; preceding `65ffa0d`.

**Changed**
- Reproduced a voice-only draft disappearing from unfinished notes: stopped
  voice belongs to canonical attachment metadata, not legacy draft JSON.
  Recovery now counts only live voice metadata for the exact draft/patient.
- Filter meaningful content before the query limit so empty recorder drafts
  cannot hide older work. Title/voice previews and meaningful SOAP sections
  remain visible. Recovery still selects the exact scoped draft ID.
- No new schema, dependency, permission, route or version bump. This is the
  same unreleased .50/code66 candidate; the earlier source65 QA APK is private.

**Verified**
- Full `npm run check`:159 suites/2,248 application tests and five workflows.
  A subsequent focused lint pass verifies the corrected import order without
  warnings. Migrated SQLite, recording acknowledgment and actual recovery-card
  regressions run; regeneration reports no schema changes.
- Exact `65ffa0d` hosted CI succeeds. Fresh .49 emulator export independently
  retains all4,117 original rows/49 tables/34 media before the .50 upgrade.

**Not verified**
- This recovery-index fix has not yet run in native .50. The source65 x86 APK
  builds and passes native package inspection but is neither installed nor the
  final candidate. Owner arm64/phone acceptance remains open; `dist/` is .39.

**Open threads**
- Build the frozen current source incrementally, then test .49-to-.50 upgrade,
  raw-only conflict adoption, separate publication, exact selected outpatient
  draft, incomplete dates and the real voice-only recovery card. Independently
  verify full archives and acknowledged restore/cold cleanup.
- The remaining product gates in `IMPLEMENTATION.md` remain open; native smoke
  tests do not finish the eight manual forms or clinical/shift/device acceptance.

**Gotchas**
- `persistRecording` requires `(recording, target, now)`. Test setup failures
  from reversed arguments/missing time are not app failures.
- The owned5556 AVD cold boot showed a System UI dialog. Actual retained app
  UI/export worked after Wait; startup ANRs belong to other packages. Keep this
  observer anomaly separate from app acceptance and do not drive unrelated5570.

---

## 2026-10-09 — Persist note origin and exact raw recovery (0.11.50 source)

**Agent:** GPT-6 via Codex; primary implementation and verification.
**Commits:** this source checkpoint; preceding `a1aeaaa`.

**Changed**
- Reproduced two .49 data-integrity regressions: an outpatient draft attached
  to a later admission, and a reopened older draft overwrote a newer correction.
  Migration0028 persists the original Note/encounter basis, raw date/clock and
  revision. Publication, raw writes and discard check that ownership/revision.
- Legacy/conflicting drafts require full visible comparison and exact-row
  adoption. Adoption changes the raw draft only; clinical Save stays separate.
  Cancelled, delayed and old-dataset confirmations cannot rebase another intent.
- Reproduced identical routes for different unfinished cards. Each card now
  selects its own scoped draft ID; a missing/foreign ID cannot fall back to
  another draft. Loaded/completed editor parents remain mounted on retirement.
- No new dependency, permission, page or backup scheme. Version .50/code66.
  Added the accepted historical .49 emulator report in `validation-0.11.49.md`.

**Verified**
- Full `npm run check`:159 suites/2,243 application tests and five workflows;
  typecheck/lint/both formatting checks green without warnings. Reproduction,
  real migrated-SQLite conflict/audit rollback, actual mounted-editor lifecycle
  and old/current backup-import checks run. Regeneration adds no schema changes.
- .49 native note/history ownership, exact intended version restore and
  acknowledged base restore/cold export pass. Independent archives preserve
  all4,117 original rows/49 tables/34 media; details and rejected observers are
  in its report. Hosted .49 exact-source CI succeeds. Open PR heads1–5 unchanged.

**Not verified**
- .50 native acceptance/hosted CI/owner arm64 build and physical phone are
  pending at this source checkpoint. `dist/` remains .39. No claim of crash-free
  operation, power safety, full-shift timing or second-device recovery.

**Open threads**
- Finish .50 frozen-source native recovery and old/current schema witnesses.
  Use one owned serial; the previously used5556 was absent at the fresh inventory.
- Follow `IMPLEMENTATION.md`:eight raw manual forms, correction/trash/rich-text
  and complete clinical workflows remain; phone testing is not the sole gate.

**Gotchas**
- Raw legacy drafts have null origin and must be reviewed; never manufacture a
  current basis on reopen. Invalid visible date text is not its prior timestamp.
- Component header options are mocked, so use the actual bottom action label
  in tests. A missing test locator is not an observed app failure.

---

## 2026-10-09 — Scope note readers and fence version restoration (0.11.49 source)

**Agent:** GPT-6 via Codex; primary implementation and verification.
**Commits:** this source checkpoint; preceding `ac4d335`.

**Changed**
- Note/history reads require their live patient and reject foreign routes or
  malformed version ownership. The editor retains original route identity,
  scope and typed input through route reuse, deletion and read/concurrent changes.
  Publication compares the exact loaded Note in its synchronous transaction.
- History restore owns the shown version/current row, original dataset, live
  patient/encounter and one mounted/focused confirmation. Field/search update,
  obsolete-draft retirement, new version and id-only audit commit together.
  Successful navigation returns to the patient workspace without reopening the
  retained old editor. Late/repeated/cancelled confirmations cannot close a
  newer page or replace a restored same-ID record.
- Version0.11.49/code65; no dependency, route, schema, permission, clinical formula
  or backup-format change. Record .48 native evidence and refresh the ledger.

**Verified**
- On frozen .48 native source, a foreign patient route exposes the exact note
  body below the fold; no typing/saving occurs. A proper delayed history test
  on migrated SQLite changes a same-ID imported note before the fix. Foreign
  editing and keyed route-reuse input loss also reproduce before correction.
- New context and actual-editor/history tests pass44 cases, covering original
  ownership, same-timestamp changes, live-parent refusal, SQL-trigger rollback,
  retained drafts/input, real same-ID import, unmount/focus/route changes and
  double/late confirmation. Other existing note/form checks pass.
- Final `npm run check` passes158 suites/2,194 application tests and five workflow
  checks; typecheck/lint/both formatting checks pass without warnings.
- Exact `ac4d335` hosted CI passes. Inspected .48 native install bytes match;
  upgrade, old/fresh exits, refused/live extension writes and independent whole
  archives pass their bounded witnesses. Cold base retains4,117 rows/34 media
  exactly. See `validation-0.11.48.md` for hashes, exclusions and rejected runs.

**Not verified**
- .49 native, owner arm64 and physical acceptance are pending at this source
  checkpoint. No crash-freedom, full-shift timing or solved pressure/boot ANR.
- The mounted Note basis is not persisted conflict recovery for older restored
  drafts, original new-note encounter ownership or the eight manual raw forms.

**Open threads**
- Build/inspect/install frozen .49; accept foreign-note/history refusal and
  actual history restore/return with independent full archives and cold cleanup.
- Complete persisted note-draft origin/conflict handling and original new-note
  encounter context. Pilot shared idea/topic raw recovery, then the remaining
  manual forms. Continue history/trash, rich text, shift/follow-up and native
  heavy-shift/IME/large-font/physical gates in `IMPLEMENTATION.md`.

**Gotchas**
- A test invoking an unmount/route confirmation inside the same React `act`
  has not observed the committed change. Split those phases before judging a
  stale callback; the valid same-ID SQL-import regression remains separate.
- Early negative probes passed a proposed object signature into the old
  ID-only API and hit binding errors; they are not restore-defect evidence.
  The actual old history screen/confirmation test proves the dangerous write.
- Native body fields may be below the initial viewport. Fresh bounded scrolling,
  not the first hierarchy alone, established the foreign-note body finding.

## 2026-10-09 — Navigator ownership and live extension parents (0.11.48 source)

**Agent:** GPT-6 via Codex; primary implementation and verification.
**Commits:** this source checkpoint; preceding `b8f44a8`.

**Changed**
- The always-on removal guard owns one attempt and its original navigator
  key/index/ordered route keys. Superseded/unmounted/focus-lost callbacks and
  stale confirmation/dismissal cannot pop a newer route, unlock another attempt
  or display its save failure there. Unchanged background removal still works.
- Extension creation/edit and place rename read live parents/current search
  basis inside synchronous transactions. Refuse invisible children, retain
  unrelated fields, and roll back a rename when a child index write fails.
  Ignore undefined patch fields consistently with SQL while honoring null;
  otherwise stored names/departments can silently disappear from search.
- Version0.11.48/code64. No dependency, schema, route, permission, clinical
  formula or backup-format change. Add .47 native evidence and refresh the ledger.

**Verified**
- Actual installed StackRouter control demonstrates targetless system Back can
  pop a newly pushed route while a targeted header POP retains it. The guard's
  16 focused tests pass, including delayed acknowledgment, focus lag, legitimate
  background removal, unmount, failure/retry and superseded/double confirmation.
- Original committed extension creation reproduces the deleted-parent bug.
  Eleven new migrated-SQLite checks and34 existing record tests pass, including
  full-row preservation and a real SQL-trigger rollback of parent/child writes.
  Two undefined-field search regressions are reproduced before correction;
  the final focused run passes61 tests across three suites.
- Final `npm run check` passes157 suites/2,168 application tests and five
  workflow checks; typecheck/lint/both formatting checks pass without warnings.
- Exact `b8f44a8` hosted CI passes. Frozen .47 QA APK/install bytes match.
  Actual Kardex hold/resume/discontinue/delete/edit/refusal and independent
  archives pass; the cold-cleaned base retains4,117 rows/34 media exactly.
  See `validation-0.11.47.md` for hashes, exclusions and rejected automation.
- GitHub refresh finds the same five reviewed open PR heads; none merged or
  approved. Their attachments and recorded blocking findings remain intact.

**Not verified**
- .48 native, owner arm64 and physical acceptance remain pending at this source
  checkpoint; do not substitute .47 native or source checks for them.
- No full-shift timings, crash-freedom claim or resolved pressure/boot ANR.
  Neither fix supplies durable recovery for the eight remaining manual forms.

**Open threads**
- Build .48 from frozen source, inspect/install and verify upgrade/exit and
  live-parent refusal on native SQLite; preserve/cold-restore the QA base.
- Pilot bounded shared idea/topic raw drafts, then remaining manual kinds with
  original dataset/context, CAS, replay and explicit conflict handling. Complete
  clinical history/trash, rich text, shift context and follow-up stages.
  Broad native heavy-shift/IME/large-font and physical gates remain open.

**Gotchas**
- To pass Jest flags, use `npm run test --workspace=@medos/mobile -- <args>`.
  The root wrapper swallowed `--testNamePattern` during the first regression
  probe; repeat the intended single negative witness with explicit workspace.
- A guard cannot require every removed editor to be focused: reset/stack
  cleanup legitimately removes background routes. Stable stack ownership is
  separate from focus and dataset ownership; keep the native guard always on.

## 2026-10-09 — Kardex mutation ownership and .46 long-note acceptance (0.11.47 source)

**Agent:** GPT-6 via Codex; two GPT-6.1 Sol/xhigh read-only reviewers.
**Commits:** this source checkpoint; preceding `8d9de14`.

**Changed**
- Current-card status/delete acknowledges the exact shown row and live
  patient/episode in one synchronous transaction with an id-only audit. Original
  dataset, latest read acknowledgment, mount/focus and same-turn locks guard
  actions. Audit insertion failure rolls back the mutation. Standing/historical
  ownership and repeated terminal timestamps are preserved.
- The manual order editor retains original route identity and loaded input
  through parent/order loss or read failure; edit publication compares its full
  original basis. Guard pending field/Cancel callbacks, duplicate save and late
  close; preserve stable native parents and unknown start. Prefix suggestions
  and prior-order prefill have separate real retries and response ownership.
- Version0.11.47/code63; no dependency, schema, permission, clinical formula or
  new route. Correct the remaining raw-form inventory to eight, including order.

**Verified**
- Focused migrated-SQLite/UI-handler checks cover same-timestamp corrections,
  changed/deleted parents/episodes, held callbacks, refresh rejection/retry,
  audit-trigger rollback, idempotence, same-ID restore, route reuse, retained
  input, duplicate/pending saves, unknown start and late suggestion responses.
  A full run exposed a stale patient-table watch expectation; updating it plus
  a real patient-deletion event test passes11 snapshot tests.
- Final `npm run check` passes156 suites/2,143 application tests and five
  workflow checks, with typecheck/lint/both formatting checks green.
- Exact `8d9de14` hosted CI passes. Its frozen .46 QA APK passes inspection,
  in-place installation and byte identity. Actual three-page/filter/full-note
  native witnesses plus independent all-row/media archives and cold base
  restoration pass. See `validation-0.11.46.md`, including interruptions.
- GitHub refresh confirms all five open PR heads still match the exact reviewed
  heads in `project-audit-2026-10-07.md`; no PR is merged or approved here.

**Not verified**
- .47 native, owner arm64 and physical phone acceptance remain pending. No
  claim of crash freedom, full-shift timing or resolved pressure/boot ANR.
- The order form remains manual: no raw/CAS/crash recovery, original new-episode
  seed, full correction history or order-trash restore is implied by these fixes.

**Open threads**
- Complete .47 native editor/status/delete/upgrade witnesses from frozen source.
- Pilot bounded shared raw drafts for idea/topic, then finish all eight manual
  kinds; order needs original episode/basis and explicit conflict handling.
  Preserve exact credentials and partial prescriptions. Existing draft stores
  stay intact; do not repurpose doctor drafts or duplicate their entire engine.
- Fix extension creation after deleted place; then further clinical restore,
  permanent correction history, rich text, shift context and follow-up stages.
  Native long shift/IME/large-font/pressure and physical gates remain open.

**Gotchas**
- The two read-only reviewers ran no tests/builds or device drivers; their
  findings were integrated and exercised by the primary. Do not count review
  prose as executed evidence.
- The .46 native fixture is removed by actual UI restore/cold archive, not
  direct database manipulation. Rejected idle/completion observations and an
  interrupted emulator session are not successful operation witnesses.

---

## 2026-10-09 — Bounded long-chart note reads and .45 native acceptance (0.11.46 source)

**Agent:** GPT-6 via Codex; primary only, no further delegation.
**Commits:** this source checkpoint; preceding `94e5d6c`.

**Changed**
- Replace all-body/all-voice reads in the notes tab with40-card keyset pages,
  short SQL projections, whole-record type filters and visible-note voice counts.
  Keep pins/date ordering with a stable ID tie-break. Page changes retain the
  patient's scroll/header/AutosaveScope; cached data cannot pose as a new filter.
  Existing text/read/voice failures remain separate and retryable. Relative note
  times use one updating page clock. Cards open the actual full note by ID.
- Read only eight short highlights on the overview; each opens its source note.
  Editor/history/export/search text is untouched. Backup/restore display reports
  phase/whole-percent changes instead of every KDF callback; crypto, completion
  and archive compatibility are unchanged. Version0.11.46/code62, no dependency,
  schema, permission, clinical formula or extra route.
- Replace chronological material in `IMPLEMENTATION.md` with a short current
  ledger retaining D01–D12/W01–W10/C01–C05 and open gates. History remains in
  handoffs, reports and Git. Explicitly retain the permanent patient/other
  clinical correction-history requirement, not just note versions.

**Verified**
- Focused47 checks across five suites cover2,000 long documents, bounds,
  pin/date/ID ties, filters beyond the first page, real SQL/component pagination,
  unchanged source text, independent read retries, retained dataset mutations
  and progress-callback cadence. Full `npm run check` passes155 suites/2,095 app
  tests plus five workflows, with typecheck/lint/both formatting green.
- Exact `94e5d6c` hosted CI passes. The cumulative .45 QA APK is inspected,
  installed in place and verified byte-identical. Actual notes, deterministic
  current location and tied-encounter kardex pass on native Expo SQLite.
  Independent actual UI archives prove all original4,117 rows/49 tables/34
  media hashes intact, plus exactly eight fixture rows during the witness.
  Actual base restore/cold export removes that fixture with exact original rows
  and media. See `validation-0.11.45.md`, including rejected automation trials.

**Not verified**
- .46 native/owner arm64/physical-phone acceptance has not run. A private
  independently decoded95-row/90-long-note fixture is staged for .46; it has
  not been restored. No measured phone latency gain or full-shift guarantee.
- The slow .45 emulator key phase/soft exception does not establish its cause
  or close the earlier pressure ANR. A rejected cleanup passphrase attempt is
  not a successful restore; only the later successful cold archive counts.

**Open threads**
- Freeze/build/inspect/install the .46 QA APK after normal pre-push checks,
  verify upgrade preservation and native multi-page/filter/full-note/voice-count
  navigation. Keep fixture cleanup and independent archived preservation in
  acceptance. Do not overlap full Jest with native building.
- Seven manual raw forms, permanent clinical correction history, further clinical
  trash/audit, visual rich text, optional shift context and follow-up stages
  remain. Native full-shift/pressure/IME/image and physical audio/power/Doze/
  provider/low-storage gates are separate; the phone is not the sole remaining work.

**Gotchas**
- Bare `jest.fn()` progress spies infer unknown arguments; type their callback.
  The first WIP typecheck was corrected, not accepted as green.
- Use `npm run test --workspace=@medos/mobile -- --runInBand …` for focused
  sequential Jest. Passing `--runInBand` through the root npm wrapper is consumed
  as an npm option. Do not change test timeouts or skip hooks to mask host load.

---

## 2026-10-09 — Coherent current encounter and kardex reads (0.11.45 source)

**Agent:** GPT-6 via Codex; primary only, no further delegation.
**Commits:** this source checkpoint; preceding notes checkpoint `a286024`.

**Changed**
- Use one admission-time-descending/id-ascending fallback across status, detail,
  current episode, default publication and lab/imaging/vital/follow-up raw reads.
  Equal or unknown times no longer send those readers to different episodes.
  Stored associations and already captured raw drafts are not reassigned;
  duplicate episodes are retained, not silently resolved or closed.
- Patient list locations rank only live active episodes in one short SQL read,
  returning one matching location per patient. Nested subscriptions retain the
  real encounter table. No per-patient read loop or arbitrary Map winner.
- KardexTab uses the existing coherent episode/order projection instead of two
  dependent reads. Initial/failed reads do not claim empty or complete counts;
  cached orders remain visible with retry. Version0.11.45/code61.
- No dependency, schema, route, permission, backup format or clinical formula change.

**Verified**
- Four tied-episode witnesses and four actual kardex read witnesses fail against
  preceding source. After correction, focused migrated-SQLite/component checks
  pass127 tests across nine suites, including preserved raw publication context,
  new clinical publication and the existing record/draft/query paths.
- Exact `a286024` hosted CI and normal pre-push check pass151 suites/2,064 app
  tests and five workflows. The separate .43 native acceptance remains bounded
  as recorded in `validation-0.11.43.md`.
- Final full `npm run check` passes153 suites/2,079 app tests and five workflows,
  with typecheck/lint/both formatting checks green. The backup orchestration
  mock now preserves actual encounter readers while bypassing only startup
  reconciliation; its focused41 tests also pass with the selection witnesses.

**Not verified**
- No .44 intermediate native build is planned: accept the cumulative .45 APK.
  No .45 native/owner arm64/physical-phone acceptance yet. The tie fallback is
  deterministic, not a clinical resolution of imported duplicate episodes.
- Broader pressure/full-shift/pagination/IME/audio/power/provider/low-storage
  gates and the earlier focus ANR remain open.

**Open threads**
- Freeze/build/inspect the cumulative .45 QA APK,
  install in place and accept native notes/kardex/location plus exact data/media
  preservation. Do not mix full Jest and the native build.
- Seven manual raw forms, further clinical trash, visual rich text, shift context,
  follow-up stages, bounded notes and broader native/physical gates remain.
  The phone is not the sole remaining work.

**Gotchas**
- A private Jest probe did not load the mobile SQL-inline transform. Only the
  witnesses run using the repository's actual Jest configuration count. Fixture
  API name/required status were corrected before final source verification.
- The first full check exposed a stale whole-module backup test mock, not a
  production missing export. Correct the partial mock; never bypass the write
  refusal witness or accept the failed full run as a passing checkpoint.

## 2026-10-09 — Retryable notes reads and native trash acceptance (0.11.44 source)

**Agent:** GPT-6 via Codex; primary only, no further delegation.
**Commits:** this source checkpoint; preceding trash checkpoint `9e7f083`.

**Changed**
- NotesTab distinguishes initial loading/read failure from a successful empty
  result, retains cached notes and offers primary/media retry. Failed voice
  reads withhold stale counts; a failed empty read no longer chooses the first
  admission template. No new screen/dependency/schema/permission/backup format.
- Record exact .43 artifact/upgrade/delete/refusal/parent/child/cold evidence in
  `validation-0.11.43.md`. Version0.11.44/code60 is source only for now.

**Verified**
- Five new read witnesses fail against the old source; final focused checks
  pass16 tests in two suites. Full source check passes151 suites/2,064 app tests
  and five workflows, with typecheck/lint/both formatting checks green.
- Exact `9e7f083` hosted CI and normal pre-push check pass. Its inspected signed
  x86_64 APK installs byte-identically. Independent upgrade export preserves
  all4,117 application rows/49 tables/34 media exactly. Actual native child-first
  restore is refused; parent restoration leaves the separately deleted note;
  explicit child restoration survives force-stop/reopen with text/voice intact.
  All three archive checks preserve every unrelated row and original context,
  record only intended audits and pass integrity/FKs. Final crash buffer empty.

**Not verified**
- No .44 native artifact/UI or .40-.44 owner arm64/physical-phone acceptance.
- No native fault injection, trash overflow/performance, full-shift/pressure,
  physical audible playback or power/Doze/low-storage sign-off. Old ANR open.

**Open threads**
- Finish seven manual raw forms (topic/idea/specialty/prescription/place/
  extension/credential), appropriate clinical trash, visual rich text, optional
  shift context/follow-up stages and broader native/physical acceptance.
- NotesTab's full note/body read and rendering remain unbounded; this read-error
  fix does not claim performance acceptance. The phone is not the sole remaining work.
- Idea areas lookup still drops a rejection; its live read/retry belongs with
  the remaining raw-form work. Freeze/build .44 after its source checkpoint.

**Gotchas**
- Fabric flattens layout-only trash rows. A private helper refused before any
  tap; fresh observed anchor/button overlap with a uniqueness check works.
  .44 test-authoring initially nested a new test; it was corrected before the
  passing focused/full checks. Neither rejected trial demonstrates an app bug.

## 2026-10-09 — Truthful trash reads and original restore ownership (0.11.43 source)

**Agent:** GPT-6 via Codex; primary only, no further delegation.
**Commits:** this source checkpoint; preceding glucose checkpoint `15f7c24`.

**Changed**
- Trash reports loading/read failures with retry, retains cached rows without
  current counts/actions on failed reads, and offers further rows beyond the
  former silent50 cutoff. Patient reads also start bounded; ties use stable ids.
- Original dataset admission covers the entire restore, including asynchronous
  audit/reminder work. Same-turn presses serialize; stale intents have one
  explicit current-view action. No success modal interrupts a restored list.
- Exact shown tombstones are checked in synchronous restore transactions.
  Patient revival/status reconcile together; notes require their original live
  patient/encounter. Captures retain their live original patient/filed destination
  and do not revive or duplicate it. Add capture restore audit. Version0.11.43/code59.
- No schema, dependency, route, permission or backup-format change.

**Verified**
- New witnesses fail against old source. After the fixes,59 focused SQL checks
  and eight actual trash callback/read tests pass; typecheck and scoped lint pass.
  Final full check passes150 suites/2,058 app tests and five workflow checks,
  with typecheck, lint and both formatting checks green.
- Exact `15f7c24` CI and normal pre-push full check pass148 suites/2,039 app
  tests and five workflows. Its signed x86_64 APK passes actual identity/JNI and
  installs in place byte-identically. Independent upgrade archive preserves4,109
  rows/49 application tables/34 media, with historic glucose units still null;
  integrity/FKs pass. Old invalid raw glucose recovers on the actual .42 UI.
  Explicit units, separate fractional/native charts and cold publication pass;
  the independent4,117-row archive has only eight intended additions and two
  intended existing changes, with original time/context and34 media preserved.
  Historic glucose remains unit-unknown after an unrelated caption correction.
  Actual SAF old/current restores and the latter's cold export preserve all
  original rows/media exactly. See `validation-0.11.42.md` for hashes/limits.

**Not verified**
- This .43 source in a built APK or on a phone. The completed .42 native witnesses
  apply to its exact artifact; do not conflate the versions.
- Timeline full pagination/every record kind, large-font/IME/pressure/full-shift,
  audio/power/Doze/provider/low-storage and the older .33 pressure ANR.

**Open threads**
- Freeze/build/accept .43 trash restores. Finish remaining seven manual raw forms,
  appropriate clinical trash, visual rich text, shift context/follow-up stages
  and full-shift/physical gates. The phone is not the sole remaining work.
- NotesTab still lacks a retry on its primary/media reads and asserts an empty
  result during initial/read failure; repair it with actual read-error witnesses.

**Gotchas**
- A normal push check overlapped the .42 native build and timed out in timeline/
  Today tests; it was rejected. The serial retry passes without timeout edits or
  skipped hooks. Do not start native builds alongside full checks.
- Trash only revives the chosen row, not separately deleted children. A deleted
  encounter/destination remains unavailable until its own recovery path is used.
- The first trash typecheck caught an incorrectly inferred test release callback;
  its explicit void type fixes the test, without changing production behavior.

## 2026-10-09 — Explicit glucose units and backward raw compatibility (0.11.42 source)

**Agent:** GPT-6 via Codex; primary only, no further delegation.
**Commits:** this source checkpoint; previous timeline checkpoint `760fc67`.

**Changed**
- Migration0027 adds a nullable glucose unit. Existing values stay unknown; new
  values select mg/dL/mmol/L inline. Separate known-unit charts, labelled unknown
  records, fractional storage, no inferred unit/conversion/clinical range.
- Raw codec2 reads codec1 without changing exact input. Untouched historic
  glucose keeps its unknown unit during unrelated corrections. Changed glucose
  requires explicit unit; three-way publication/rebase preserves the whole pair.
- Canonicalize codec shapes before original-basis comparison. Sequential input
  acknowledgment remains valid despite object key order. Remove the unused old
  patch builder; keep one persisted edit path. Version0.11.42/code58.
- Bound generic chart tick generation when floating-point addition stops
  advancing; preserve fractional/small axis labels. Invalid/nonfinite dates,
  values/references or an overflowing/collapsed domain show unavailable instead
  of invalid SVG geometry. No physiological threshold is inferred.
- Record exact .41 artifact/native/cold archive evidence, separate from this
  later source. No dependency, permission, route or backup-format change.

**Verified**
- Full `npm run check`:148 suites/2,039 app tests and five workflows, with
  typecheck/lint/format green. SQL and actual form callbacks cover two units,
  fractions/zero, unknown legacy edits, old raw documents, missing/invalid units,
  pair conflicts/rebase, sequential acknowledgment and chart separation.
  The expanded numeric/chart slice passes115 focused tests, including bounded
  ticks, distinct fractional labels and invalid geometry rejection.
- .41 signed x86_64 APK is byte-identical to the installed base. Native invalid
  BP/pulse survive cold reopen, refuse publication, then publish one corrected
  reading; direct imaging event/Back and visible kind filters/empty result work.
  Independent archives preserve4,104 rows/34 media exactly; cold export adds
  only two vitals/three drafts, including an exact open version1 `12,5` glucose
  draft for the new unit migration witness. Native fractional storage is REAL.
  Actual .39/.41-current restores retain4,104/4,109 rows and34 media exactly,
  including cold reopen after the current restore; integrity/FKs pass.
- Exact `760fc67` hosted CI passes; fresh fetch is0/0 with origin/main.

**Not verified**
- This .42 source in an APK or on a phone; .41 evidence is not .42 acceptance.
- Native timeline pagination/every record kind, large-font/IME/pressure/full-shift,
  audio/power/Doze/provider/low-storage and the earlier .33 focus/pressure ANR.

**Open threads**
- Freeze/build/inspect/accept .42
  units, unchanged unknown-value editing, version1 raw recovery and charts.
- Fix trash read failures falsely claiming empty, original dataset ownership and
  stale/live-owner restore checks. Continue seven remaining manual raw forms,
  appropriate clinical trash, visual rich text, shift context/follow-up stages
  and full-shift/physical gates. These are software gaps, not only a phone gate.

**Gotchas**
- The first full .42 check stopped on JSON formatting of app.json after a scoped
  version edit; formatter repair and the final full check pass. The initial unit
  integration exposed five original-basis/handler failures; canonical comparison
  fixes the actual issue without weakening revision or dataset fencing.
- A bounded arithmetic probe confirms the old tick loop does not advance for
  adjacent values near1e20. This is source/math evidence, not a native ANR
  reproduction or closure. Nine rendered stand-in tests cover the new behavior.
- Do not backfill units from magnitudes, nationality or a chart's selected unit.
  Existing SQL affinity retains fractions; do not edit the old numeric migration.

## 2026-10-09 — Bounded clinical timeline and direct record access (0.11.41 source)

**Agent:** GPT-6 via Codex; primary only, no further delegation.
**Commits:** this source checkpoint; preceding raw-vitals checkpoint `05b6ca3`.

**Changed**
- Timeline pages display40 events; selected kind/cursor bounds SQL before each
  source's41 short candidates. Visible panels hydrate at most six values, with
  original units, critical/flagged priority and an explicit limited-result count.
- Sort admission/discharge independently and keyset by time/binary id. No cloned
  events table. Invalid persisted dates become a partial-read error, not a crash.
- Filters remain visible, page changes reset scroll through the existing host,
  and taps open the actual record. Original autosave/dataset/focus/mount ownership
  refuses failed/delayed navigation. Incomplete pages cannot skip failed sources.
- Watch nested SQL projections/predicates/unions as well as direct FROM/joins;
  exclude synthetic projection aliases without excluding real tables of that name.
- Correct the ledger's stale claim that persistent shift reorder is not built.
- Version0.11.41/code57. No dependency, permission, route, migration or formula.

**Verified**
- Full `npm run check`:147 suites/2,006 app tests and five workflows; typecheck,
  lint/format green. Includes2,000 long notes,360 tied events without loss/repeat,
  later insertion, old admission/recent discharge, late consult response, bounded
  lab hydration, retained partial reads and actual handler navigation guards.
- `05b6ca3` normal push and exact-source hosted CI are green:
  https://github.com/CodeinScrubs/medos/actions/runs/37847693567.

**Not verified**
- APK/native acceptance of .40 vitals or this .41 timeline source, physical phone,
  power/provider/pressure handling or full product completion. Font wrapping has
  the final pre-push check and exact native inspection still ahead.

**Open threads**
- Build/inspect/install frozen source and accept new vitals, timeline pages/filter/
  direct access/IME/font/Back, compatible backup/cold/old-current restores.
- Then the seven remaining manual raw forms, appropriate clinical trash, visual
  rich text, optional shift context/follow-up review stages and full-shift/pressure
  gates. These software gaps mean the phone is not the sole remaining gate.

**Gotchas**
- Existing note/consult queries sort by pinned/status rather than clinical time;
  limiting those queries directly loses recent events. Admission-date ordering
  alone also loses a recent discharge. The timeline has its own minimal queries.
- A subquery alias is not a SQLite change-event table. Preserve the underlying
  lab/patient subscriptions. Handler tests do not establish native behavior.

## 2026-10-09 — Raw vitals and exact 0.11.39 acceptance (0.11.40 source)

**Agent:** GPT-6 via Codex; primary only, no further delegation.
**Commits:** this source checkpoint; see git log for its identity.

**Changed**
- Migration0026 adds one versioned/CAS raw vitals store. Exact invalid/incomplete
  number/date/clock/text is retained independently from clinical measurements.
- Atomic publication/retirement preserves the original encounter (including
  null), sub-minute time and unrelated edits; conflicting BP halves require
  explicit comparison. Retry cannot duplicate the measurement. Close keeps the
  draft; explicit discard soft-retires it. One patient AutosaveScope owns all.
- Publication sits above the long inline form. Doctor draft discard moves below
  fields so the first acknowledgment no longer pushes the active input down.
- Version0.11.40/code56; no new dependency, permission, route or clinical formula.
- Record exact prior APK/native/independent archive evidence in validation-0.11.39.md.

**Verified**
- Full `npm run check`:145 suites/1,986 app tests and five workflow checks;
  typecheck/lint/format green. Includes raw remount, invalid publication, original
  admission, rollback, revision conflicts, BP pair, dataset replacement, late
  acknowledgment, failed switch/Close and continued autosave after rebase.
- Prior d21ca0e APK: actual native raw recovery/publication, two-photo source
  import, font/IME/Back checks, inspected signed QA/owner artifacts and identical
  JS bundles. Strict independent oracle:4,092 prior rows preserved with exactly
  two intended edits and12 additions;34 media checked. Cold/old/current-cold
  restores preserve4,104/4,092/4,104 rows exactly. Exact-source hosted CI passes.
- Fresh fetch0/0 with origin/main; five reviewed PR heads remain unchanged.
  Baseline144 suites/1,957 tests and this full check exit without worker warnings.

**Not verified**
- New 0.11.40 source in an APK or on a phone; .39 evidence does not cover it.
- Physical hardware/audio/power/storage pressure or full product completion.

**Open threads**
- Bound/filter large timelines and direct access to their records. Then remaining
  topic/idea/specialty/prescription/place/extension/credential raw forms, clinical
  trash, visual rich text and whole-shift/pressure acceptance. Build/accept exact
  final source. The physical phone is not the sole remaining gate yet.

**Gotchas**
- A post-emulator-restart System UI ANR interrupted one rejected .39 QA trial;
  acknowledgment and subsequent native restore/export succeeded. It is not a
  MedOS crash, and does not close the older .33 pressure/focus ANR.
- UIAutomator reports an empty date field's hint as text; test actual valid input,
  not an assertion that a reported hint is empty. Keep abandoned trial evidence.
- Vitals fixtures use the same controlled clock for useNow and database defaults;
  future-date validation was not weakened to accommodate a mismatched fixture.

## 2026-10-08 — Durable remaining raw forms and atomic photo batches (0.11.39)

**Agent:** GPT-6 via Codex; two GPT-6.1 Sol/xhigh contributors for doctor forms
and photo batches stopped at their usage limits. Primary reviewed, integrated,
corrected and ran verification itself.
**Commits:** this application checkpoint; native/artifact record follows.

**Changed**
- Migration0025 adds doctor directory/profile/rating, imaging and caption raw
  draft stores plus a photo operation journal. Exact invalid/incomplete input
  remains a draft; validated publication and retirement are atomic/replay-safe.
- Original dataset, first loaded basis, live owner and original encounter remain
  fenced. Compare/Load/Keep/discard recheck current versions. Late acknowledgment
  cannot close a newer route; headers/native parents stay stable.
- Every selected source is copied and fingerprinted before photo derivatives;
  all attachments and an optional lab panel publish together. Explicit retry
  works without picker grants once the source copy exists. Pending photos block
  capture filing/reassignment/empty cleanup. Failed/retired media are retained.
- Use existing dialogs/screens for recovery and one explicit read-only inventory
  on Backup. Keep mine no longer stops caption autosave. Bounded prompt scrolling
  keeps large-font/failure controls reachable. Remove unused direct photo storage.
- Version0.11.39/code55. No dependency, permission, route or clinical formula.

**Verified**
- Full `npm run check`:144 suites/1,957 app tests and five workflow checks;
  typecheck/lint/format pass. The concurrent native build coincided with one
  worker-exit timeout warning; handle diagnostics are pending, not ignored.
- New real-SQL/component checks cover raw cold remount, invalid input, independent
  field correction, third writer, retirement rollback, duplicate submission,
  actual dataset replacement, original navigation and continued autosave after
  rebase. Photo checks include changed/truncated bytes, native/SQL failure,
  whole-batch rollback, original-owner rejection, retry and old/current restore.
- Regenerating migrations reports no schema change. Normal fetch shows0/0 with
  `fc0b7fa`; all five previously reviewed PR heads remain unchanged/unmerged.

**Not verified**
- This entry does not yet assert completed APK/native acceptance, hosted CI,
  phone hardware, acoustic output, power/full-space recovery or pressure closure.

**Open threads**
- Finish exact APK inspection/install and native IME/font/cold recovery, photo
  import, compatible backup/restore and independent row/media comparisons.
- Then vitals/other remaining manual raw forms, appropriate clinical trash,
  bounded large-record timeline and full-shift/pressure gates. Physical phone
  remains separate; do not report that it is the sole remaining work yet.

**Gotchas**
- Test stand-ins must exercise the journal path, not the removed `storePhoto`.
- Keep all source/partial/trash files; inventory is not deletion authorization.
- Do not edit application source after APK bundling; rebuild if a native check
  finds a source correction. `prebuild` regenerated native output here.

## 2026-10-08 — Clipboard lab units and reference compatibility (0.11.38)

**Agent:** GPT-6 via Codex; primary only, no further delegation.
**Commits:** application `cf5c571`, native/artifact record `4dd10bb`; this
follow-up records successful delivery and recovered historical ANR evidence.

**Changed**
- Keep explicit pasted values and their units together. Clear an existing range
  when the explicit unit changes; apply a preset range only to its own unit.
- Compare unit labels after outer trimming, without case folding SI prefixes.
  Charts exclude differently labelled units rather than silently combining them.
- Reuse the existing brief paste acknowledgment for suppressed incompatible
  ranges. No conversion, formula, dependency, permission, route or migration.
  Version 0.11.38/code 54; earlier stored results are not guessed or rewritten.
- Record the actual successful 0.11.37 hosted CI delivery.

**Verified**
- New SQLite screen and chart witnesses fail before correction; the focused
  two suites pass 98 tests afterwards. Full check passes 137 suites/1,864 app
  tests and five workflows, including typecheck/lint/formatting.
- Inspected/installed byte-identical QA APK passes real clipboard reads, same-
  unit range retention, changed-unit raw cold recovery and publication, new
  differing-unit preset refusal and case-distinct native trend grouping.
- Independent upgrade comparison preserves 4,079 rows/44 tables/28 media hashes;
  final cold comparison preserves 4,092 rows with only intended test additions/
  soft-retained revisions. Integrity/FKs clean. Three captured Save returns
  keep their PID/no fatal. No app data cleared; airplane mode remains on.
- Five PR heads unchanged from previous review; none merged or commented on.
- Signed/inspected owner APK is built: arm64-v8a, 53,118,611 bytes, SHA-256
  `c96496eb36d12640a6db8a2ce646b9eb98c85a0dbdff6bc68904154126cf20b1`.
  Actual embedded JS is byte-identical to accepted QA. See validation-0.11.38.md.
- Normal push check passes 137 suites/1,864 app tests+5 workflows. Exact
  `4dd10bb` passes hosted CI 37815414966, including migrations and Android bundle.
- A private bugreport recovers the old PID 11600 input-focus ANR's late stack;
  it matches the 0.11.33 pre-upgrade evidence. No ANR is recorded since this
  guest boot. The late stack identifies no actionable app Java operation;
  pressure cause remains open, with time-aligned tracing next.

**Not verified**
- Physical A52s, pressure/full-shift and clinical-review gates remain open.

**Open threads**
- Remaining raw doctor/photo forms and photo batch recovery are unchanged.
  Historical incorrectly imported ranges need source/physician review.
- Reproduce pressure with main/JS/render/system scheduling and event-time
  stack/exit evidence. Do not silently relabel the recovered old ANR as fixed.

**Gotchas**
- `mg` and `Mg` cannot be case-folded. See validation-0.11.38.md for the
  precise cases and primary SI reference. Do not add guessed unit aliases.
- Focused lab Save immediately returns; a driver waiting for completed Close
  was rejected. Later trials verify the expected return and stored columns.

## 2026-10-08 — Final 0.11.37 native recovery and artifact acceptance

**Agent:** GPT-6 via Codex. The two GPT-6.1 Sol/xhigh reviewers reached their
usage limits; the primary completed integration and verification without
further delegation.
**Commits:** application `856ef8d`, `f1ae818`, `5924bd1`; this follow-up records
the actual delivery evidence. Application source stays `5924bd1`.

**Changed**
- Recover exact companion raw input in additive migration0024; explicit
  publication and soft retirement are atomic and replay-safe. Harden the three
  manual doctor forms against stale intent, duplicate submit and field overwrite.
- Persist imported photo checksum/original MIME. Add custom lab Unit, independent
  Remove beside invalid/H/L markers and recorded units in table/history.
- Keep publication/Close above the IME in one stable header slot. Actual numeric
  mono metrics exposed a table overflow; explicit value/unit lines and shared
  font-scaled geometry keep each value within its own row. No dependency,
  permission, route or clinical formula added. Version0.11.37/code53.

**Verified**
- Final full `npm run check`:137 suites/1,857 app tests and five workflow tests;
  typecheck/lint/formatting green. New regression witnesses fail before correction.
- In-place emulator upgrade preserves all4,070 old rows/43 old tables/28 media
  hashes, adding one empty table. Native companion raw cold recovery, IME-open
  invalid refusal, one publication and soft discard pass on `f1ae818`.
- Directory/profile/rating publication/Close and lab Unit/invalid/H/L Remove
  pass on `f1ae818`; independent archive comparison catches/corrects a QA-driver
  field-selection error and proves4,078 exact rows/44 tables/28 media hashes.
- Final `5924bd1` QA APK is inspected, installed in place and byte-checked.
  Actual screenshots/native bounds pass at font scales1/1.6. Another in-place
  archive comparison proves all4,078 rows and media unchanged.
- Final incomplete companion is exact after acknowledged autosave/force-stop:
  4,079 rows, one live raw draft, no additional published contact. Current restore
  retains old forms read-only until explicit Close; cold comparison is exact.
- Actual0.11.36 restore preserves4,070 old rows/media and clears the new draft
  table. Returning to0.11.37 and cold reopening preserves all4,079 rows/44 tables/
  28 media hashes, with clean integrity/FKs. Tested Close keeps its PID/no fatal.
- Airplane mode is enabled. Normal font/previous hardware-IME setting restored;
  app stopped before the owner build. Five open PR heads remain unchanged from
  the earlier review; none was merged or commented on.
- Signed owner APK built/inspected: arm64-v8a,53,118,223 bytes,
  SHA-256 `2939d2832bdb0feae1480b4f642bfa07c765a3852f681545e910ae326675b817`.
  Version/code/signature/JNI checks pass; actual embedded JS bundle is identical
  to the accepted final QA APK. See validation-0.11.37.md for full identities.
- Normal push/check passes137 suites/1,857 app tests+5 workflows. Exact delivery
  `3b420d3` passes hosted CI run37802082123 (checks, migration regeneration and
  Android bundle). No hook or check bypassed.

**Not verified**
- Physical A52s hardware, acoustic voice output, HEIC/camera, real reminders/
  SAF grants, power/low-space and a full heavy shift. Earlier0.11.33 pressure
  ANR remains unresolved; ordinary emulator success does not close it.

**Open threads**
- Next P0: durable doctor/profile/rating and photo-caption/imaging raw input;
  photo batch journal/atomic batch/new lab panel publication and orphan inventory.
  Never delete unlinked originals as a shortcut.
- Continue physical/performance/clinical acceptance in IMPLEMENTATION.md.
  No claim of complete product acceptance or zero crashes.

**Gotchas**
- Duplicate section/field captions selected Tags instead of Notes in one QA
  trial; the independent database oracle caught it. Use actual field bounds and
  confirm the stored column. IME-covered footer taps are also invalid evidence.
- Use actual Text/theme metrics, not string mocks, for font/cell-fit checks.
  Font configuration recreation may race deep links; reject that driver attempt
  and obtain a fresh route. Intermittent fast-hierarchy pulls are not success.
- Source-specific details, rejected trials and APK hashes are in
  validation-0.11.37.md. Detailed synthetic evidence remains ignored under
  private/validation-0.11.37; no patient data or keys were added to the repository.

## 2026-10-08 — Companion raw recovery and manual form integrity

**Agent:** GPT-6 via Codex; two GPT-6.1 Sol/xhigh reviews. Primary owns integration
and verification; both reviewers stopped at their usage limits. No further
delegation is running.
**Commits:** source checkpoint `856ef8d`; stable-header native follow-up is being
recorded separately. Final native/artifact evidence will be
recorded in a follow-up documentation commit, not inferred from software tests.

**Changed**
- Add migration0024/contact_form_drafts for exact companion input, CAS,
  explicit competing-draft comparison and atomic publication/soft retirement.
  Incomplete input is recoverable without publishing a patient contact.
- Retain companion/directory/profile/rating forms through read failure,
  deletion and restore; original dataset admission, synchronous input/submission
  locks and focused Close prevent stale publication or popping another route.
  Directory/profile patches compare only changed fields; specialty fields
  conflict as a group. Doctor raw text is still process-local.
- Persist photo checksum/original MIME already returned by import. Add custom
  lab Unit, independent Remove beside invalid/H/L flags, and units per value
  in flowsheet/history. No unit guessing, conversion or clinical formula.
- Version0.11.37/code53; no new dependency, route or permission. Contracts and
  remaining priorities are in architecture/IMPLEMENTATION/validation-0.11.37.md.
- Actual native follow-up adds one stable publication/Close slot above the IME
  for companion and the three manual doctor forms, using their existing handler.
- Native table follow-up sets explicit number/unit line metrics and scales the
  shared row/header/column geometry with font size. Inherited numeric mono
  metrics overflowed the original fixed height; original values are unchanged.

**Verified**
- Clean baseline a08bc18: brief/check green,134 suites/1,780 app tests+5 workflows.
- Photo/lab regression witnesses fail before correction; corrected group83
  tests passes. Integrated form/occasion/flowsheet group111 tests passes.
- Final full `npm run check`:137 suites/1,851 app tests+5 workflows, typecheck,
  lint and formatting green. Real SQLite includes CAS, rollback/replay, raw
  roundtrip, competing third writer, original generation and old/current restore.
- Real Screen/Column/View tests retain native stacking parent/header through
  submission/close. These tests do not prove native Android behavior.
- First inspected856ef8d QA APK installs in place and preserves all4,070 old
  rows/43 old tables/28 media exactly, adding one empty table/25th migration.
  Actual incomplete phone/name/notes/relation survive force-stop/cold reopen.
- Native IME covered footer Save; the attempted tap typed a keypad digit. This
  trial is rejected. Four new header witnesses fail before correction; corrected
  contact/manual-doctor group passes50 tests. Full header-final check passes137
  suites/1,855 app tests+5 workflows, typecheck/lint/formatting. Native retest pending.
- Inspected/installedf1ae818 passes actual IME refusal/publication/discard,
  raw cold recovery, contact/lab/doctor-family Save/Close with unchanged PID.
  Independent archives prove4,071 raw /4,072 published /4,073 discarded rows;
  all unrelated data/media are exact. Corrected doctor/lab checkpoint is4,078/
  44/28, with exact requested text/unit and unchanged unrelated rows.
- Real-text layout group9 tests and related layout/intent group26 pass, including
  font scales1/1.6. Final integrated check passes137 suites/1,857 app tests+5
  workflows, typecheck/lint/formatting. Layout APK/native retest is pending.

**Not verified**
- Final stable-header0.11.37 APK/native restore/publication/close are pending.
- Physical A52s, HEIC/camera, voice/reminders/SAF, power/low-space, pressure and
  full heavy-shift acceptance. Earlier0.11.33 pressure ANR remains open.

**Open threads**
- Finish actual0.11.37 emulator upgrade/raw cold recovery/Save/Discard and
  signed owner APK inspection; record hashes/source/CI in this entry/report.
- Next P0: durable doctor/profile/rating and photo-caption/imaging raw forms;
  durable photo-batch journal/atomic batch/new lab panel and orphan inventory.
- Physical/performance/clinical gates in IMPLEMENTATION remain open. Five PR
  heads are unchanged; none was merged or commented on in this scope.

**Gotchas**
- Keep one AutosaveScope and original token, including a child mounted after
  restore. Recheck compared id/revision/body before accepting delayed Load.
- Retain scroll/native noncollapsible parent/header throughout completion.
  String host mocks concealed the very native-parent invariant being tested.
- Underlying UI-dump button bounds may be covered by the IME. Inspect the real
  screenshot and use the stable header; tapping hidden footer bounds is invalid.
- Duplicate section/field captions also misled the QA driver into Tags. The
  independent SQLite oracle caught it; use the final field caption, verify the
  screenshot and stored column, and retain the rejected trial as evidence.
- `Text numeric` uses mono metrics even with a tiny variant. Use actual Text
  and theme in a cell-fit test; string mocks hid the inherited line height.
- Export/compare the existing synthetic dataset before upgrade. Never wipe
  app data, sweep orphan media or substitute a QA ABI artifact for owner dist/.

## 2026-10-08 — Verify native image editing, raw recovery and restore

**Agent:** GPT-6 via Codex; two GPT-6.1 Sol/xhigh read-only reviews earlier in
this image scope. Primary owns all integration, checks and native interaction.
**Commits:** final application `f5cd5df`, following history `0c7d788` and true
touch-down `427c6d5`. Earlier verified checkpoint `4c24534` follows `7d5b6d9`,
`04cf61f`, `9591ee0`. This documentation commit records final artifact evidence.

**Changed**
- Record bounded image acceptance in validation-0.11.36.md and update execution
  ledger. One viewer/editor, recoverable raw typing, reversible marks/crop/rotate
  and retained history; no source overwrite, new dependency or permission.
- Follow-up: history lists fetch only id/revision/date; load one chosen body
  within the original admission and matching attachment/readable row state.
  Opening the editor must not load every lifetime image document into memory.
- Capture the true source-coordinate touch-down before pan activation. Pen and
  highlight taps leave a dot; arrow/view keep their movement threshold. Resize
  before activation and initial letterbox touches cannot become a mark.
- Native follow-up correction: `427c6d5` fixes initial crop/arrow coordinates,
  but zero-distance pan did not draw a stationary dot. Exclusive pan/tap now
  separates a completed dot from a stroke; independent tap intent survives pan
  finalization. Acknowledged marks/history remain unchanged.

**Verified**
- Checkpoint `4c24534` full source/pre-push checks: 134 suites/1,768 app tests
  and five workflows; exact checkpoint CI37765074893 success.
- Lightweight-history full check: 134 suites/1,770 app tests and five workflows.
  Large-body metadata budget and matching readable/owned selection pass on real
  SQLite. No schema or persistence format changes in this follow-up.
- Touch-down follow-up full check: 134 suites/1,775 app tests and five workflows;
  five regression witnesses fail before correction and pass afterwards.
- Native stationary-dot witness failed on `427c6d5`; two focused software
  witnesses also fail before the tap correction. All 21 pointer tests pass
  after it. Full check passes 134 suites/1,780 app tests and five workflows;
  final inspected installed `f5cd5df` passes stationary pen/highlight dots,
  Down/Up/crop, actual PNG pixels, lazy baseline/reapplied history and native
  Save/Back with unchanged PID. Nine experimental versions remain archived.
- Installed QA APK bytes/signature/JNI inspected; offline in-place upgrades
  preserve data. Native final-point/erase/Undo, mixed Persian/English text,
  cached readiness/repeated PNG, crop/rotation, original sharing and history pass.
- New full restore and cold reopen preserve exactly 4,070 rows/43 app tables/
  28 media hashes, including six versions and live pending text. Old .35 restore
  applies SQL defaults and clears absent new image tables. Integrity/FKs clean.
- Final `f5cd5df` repeat restore/cold comparison again preserves exactly 4,070/
  43/28, six versions and exact pending text; no MedOS fatal/ANR record observed.
- Signed owner arm64 APK built and inspected: 53,061,747 bytes, SHA-256
  `2af6e2018b17d22f281319fdea4f98c8148d0738101bee26afe0c4cfb03aa449`.
  Actual owner/installed QA bundles match exactly; artifact details are in
  validation-0.11.36.md. No QA artifact is copied to dist/.
- Final application `f5cd5df` normal pre-push check passes 134 suites/1,780 app
  tests and five workflows; exact CI37773234503 succeeds, including schema
  migration consistency and Android bundling.
- Native process retained through final Save/Back closes; no MedOS fatal/ANR
  record observed. Five PR heads still unchanged; none merged or commented on.

**Not verified**
- Owner arm64 APK has not been installed on a physical device in this run.
- Physical A52s, power/low-space, actual HEIC/camera, pressure/24-hour use and
  complete product/performance acceptance. Earlier .33 pressure ANR stays open.

**Open threads**
- Next P0: companion/doctor raw recovery and remaining original-intent/navigation
  gates; photo captions/imaging raw forms also remain. Keep existing scope/CAS
  contracts rather than adding a general form framework or duplicate screen.
- Safe orphan inventory/photo-import journal; custom lab units/Remove access;
  physical/pressure/clinical gates in IMPLEMENTATION. Do not sweep orphan files.

**Gotchas**
- Read actual native release coordinates; move-only tests missed a clipped line
  end. Source tests alone missed that and cached-image onLoad behavior.
- Viewer retains selected original mode; explicitly select edited mode when
  validating an annotated/baseline PNG. QA receiver is emulator-only/private.
- Old restore retains three unreferenced synthetic files; all old media remain
  intact. This is open orphan accounting, not proof of complete restore cleanup.
- Idle-based QA reads timed out during one ongoing restore; later fresh native
  completion and exact cold data were checked. A failed temporary-XML pull also
  required a new dump. Do not count failed automation reads as accepted UI.

## 2026-10-08 — Reversible image annotation and recoverable raw text

**Agent:** GPT-6 via Codex; two GPT-6.1 Sol/xhigh read-only reviewers, primary
owns integration, tests and native acceptance.
**Commits:** image foundation `7d5b6d9`, share `04cf61f`, coordinates `9591ee0`,
then the focused release-point/draft-limit correction;
native artifact/evidence follow separately.

**Changed**
- Viewer opens one editor: pen/highlight/arrow, Persian/English text, crop/rotate,
  undo/redo, recoverable drafts and retained versions. No original overwrite.
- Additive migration0023 and CAS publication; explicit compared conflicts retain
  both branches. Original generation/focused navigation/stable native parent.
- Verify photo copies and cache PNG readback; correct original MIME and bounds.
  Picker crops only after import. No npm dependency. Version .36/code52.
- Pinned SVG 15.15.4 cache-hit onLoad patch in config plugin; see architecture.
- Native share admission also rejects rapid duplicate taps through sheet close;
  the canvas has one accessible label for explicit touch geometry and review.
- Autosave status keeps its row mounted; a viewport resize stops the active
  pointer rather than mapping later points into a changed coordinate frame.
- Native PNG/SQLite exposed a missing final release point; all three drawing
  tools now commit it. Erase also handles the middle of sparse path segments.
  The draft decoder enforces the same embedded-image limit as its encoder.

**Verified**
- `npm run check` green: 134 suites/1,768 app tests plus five workflow tests.
- Real migrated SQLite: atomic failure rollback, retry, exact raw text, competing
  editors, same-ID restore fencing, old-backup absent-table/default behavior.
- Pointer witnesses: text taps, letterbox rejection, denied strokes, combined
  zoom/pan and crop. Copy corruption/truncation and PNG incompleteness refused.
- Eleven canvas witnesses pass, including final release coordinates, sparse
  erasure and interrupted resize. The oversized embedded draft witness failed
  before the matching decoder correction and passes with final source.

**Not verified**
- Native acceptance of final source, physical A52s and pressure.
  A software pass is not proof of native shaping, bitmap content or stability.

**Open threads**
- Finish native .36 acceptance before calling the new image workflow delivered;
  build/inspect owner APK only from the final source. Log validation-0.11.36.md.
- Other P0s remain: contacts/doctor raw recovery, safe orphan accounting, custom
  lab units/Remove and physical/pressure/24-hour gates in IMPLEMENTATION.

**Gotchas**
- SVG onLoad previously skipped cached images; prebuild must apply the plugin
  before Gradle. Invisible export host is 240dp; output dimensions are physical.
- An acknowledged draft is recoverable; an active pointer before persistence
  is not. Photo imports still lack a durable journal and may leave orphan copies.

## 2026-10-08 — Verify raw lab recovery and deliver the signed owner APK

**Agent:** GPT-6 via Codex; primary owns integration and native verification.
**Commits:** application `d2bcbea` (following `1daa513`, `b10b4c2`, `c8f6749`);
this commit records evidence only.

**Changed**
- Final .35 application: recoverable raw lab form, atomic/CAS publication, stable
  header access with IME, and manual row edits protected from delayed clipboard.
  No further application changes in this evidence commit. No new dependency.

**Verified**
- Normal source/pre-push check: 128 suites/1,704 app tests, three workflows;
  exact-source CI37718940223 success. Final documentation push reruns checks.
- Inspected/installed final QA bytes: offline upgrade preserves every row/file;
  historical raw edit cold recovery, invalid Save refusal, keyboard-open edit
  publication and soft draft discard pass. Actual routes close with one PID.
  Final cold export matches all 4,057 rows/41 tables/25 media hashes exactly.
- Signed/inspected owner `dist/MedOS-0.11.35.apk` (arm64, code51), SHA-256
  `845445767c12e3fe0b425fc9d5e5e599730714517163541c1e0eed5463fe0a5f`.
  Exact source/artifacts, earlier probes and limits: validation-0.11.35.md.
- Five open PR heads remain identical to the 2026-10-07 review; none merged.

**Not verified**
- Physical A52s, native delayed-clipboard fault, rapid typing under load,
  power/low-space/active recording, pressure/24-hour or full product acceptance.
  The earlier .33 pressure ANR remains unresolved; later success does not erase it.

**Open threads**
- Next P0: companion/doctor raw recovery and original intent/navigation gates;
  safe orphan inventory next, without deleting unreferenced media to hide issues.
- Focused lab UI corrections: custom unit entry and Remove access on flagged/
  invalid custom rows. Physical/pressure/clinical gates remain in IMPLEMENTATION.

**Gotchas**
- Numeric injection without acknowledged clearing once yielded `2,5`, not
  `12,5`; rejected. UIAutomator reports the empty field's `—` hint as text.
  Confirm exact input before counting a trial. The partial injection's cause
  was not proved. Never tap a footer obscured by IME or run UI acceptance during
  a native build. Preserve failed evidence in private/validation-0.11.35/.

## 2026-10-08 — Preserve manual values during delayed lab clipboard retrieval

**Agent:** GPT-6 via Codex; narrow follow-up owned/reviewed by primary.
**Commits:** correction in this commit; header source `b10b4c2`.

**Changed**
- Clipboard takes its baseline from the form's synchronous latest fields before
  native retrieval, and compares arrival rows before applying each paste line.
  Newer value/unit edits, clears, renames/deletes and newly entered nonempty rows
  survive; unrelated typing remains available. The existing alert reports skipped
  changed values. No dependency/schema/route or second saver/guard.
- Final refinement compares immutable row identity: even explicitly retyping
  the original value survives. Value equality alone missed that intent; its
  additional witness fails before refinement. Keep row updates immutable.

**Verified**
- Two overwrite witnesses (type15 or clear while waiting for Hb14) fail before;
  four suites/54 tests pass after, including real persisted raw values unchanged
  clinical data. Final full/pre-push check remains required.
- Exact b10b4c2 CI37716809376 succeeds. Its inspected installed QA bytes preserve
  all4,050rows/41tables/25files across replacement of the earlier probe. Actual
  keyboard-open header Save/native close passes; independent export confirms one
  new panel/value, retired original draft, original encounter and4,052rows with
  all unrelated data/media unchanged. See validation-0.11.35.md.

**Not verified**
- Final clipboard-source CI/APKs/native retest/owner build yet. No physical A52s,
  native delayed-clipboard fault, pressure/24-hour/power/low-space/full acceptance.

**Open threads**
- Freeze/push final source; rebuild/inspect x86_64, compare actual installed hash
  and preserve new35-published baseline. Run actual edit raw cold recovery,
  invalid Save refusal, keyboard-open edit publication, soft draft discard and
  final cold exact export. Then build/inspect owner arm64 and record evidence.
- Continue companion/doctor raw recovery, original-intent gates and safe orphan
  accounting. Later UI: manual custom units and remove-row access when a flag/
  invalid marker occupies the custom row's only action position (source-visible).

**Gotchas**
- Compare against arrival fields, not the mutable paste accumulator: duplicate
  rows within one clipboard must retain their existing last-line behavior.
- Extra QA keystroke was corrected before header acceptance. No failed footer
  tap was counted as publication, and no owner .35 artifact has been delivered yet.

## 2026-10-08 — Reach lab publication above the keyboard

**Agent:** GPT-6 via Codex; this narrow follow-up was reviewed/tested by primary.
**Commits:** correction in this commit; raw lab source `1daa513`.

**Changed**
- Retain a compact lab header publication/Close slot, using the same validated
  action as the footer. Stable title/right-slot presence throughout pending and
  completed states; no guard/writer/route/dependency/schema/version change.
- .35 is still under native acceptance; no owner .35 APK has been delivered.

**Verified**
- Initial .35 source check/CI and inspected installed QA hash. Offline upgrade:
  every4,049old rows/40tables/25file hashes preserved, new empty draft table,
  23migrations and clean integrity/FKs. Actual invalid raw range cold recovery;
  independent export confirms all raw fields and unchanged clinical data.
- Native IME occlusion witness: footer target in app hierarchy was behind Gboard;
  tap appended a synthetic character, did not invoke Save. No publication/close
  success was claimed. New/edit header witnesses fail before correction.

**Not verified**
- Rebuilt final-source .35 header publication/native close, edit/discard/cold
  round-trip and owner APK yet. Final check/CI must follow this source too.
- Physical A52s, low-space/power, pressure/24-hour/full-product gates remain.

**Open threads**
- Correct the extra synthetic character, export pre-header baseline, freeze
  this source and rebuild x86_64 without prebuild (code51 native project exists).
  Inspect actual installed bytes, preserve all rows/files, exercise actual header
  Save with IME open and edit/discard, then build/inspect owner arm64.
- Then companion/doctor recovery and other execution-ledger gates.

**Gotchas**
- An app-only UI dump omits IME occlusion. Confirm target lies above the observed
  keyboard inset; never tap through it or count a Gboard keystroke as Save.
- The date label's horizontal overlap identifies the wrong input in the old QA
  helper. Use its observed unique hint and verify that same field focused/typed.
- Wait for actual cold-ready markers; retain rejected setup evidence.

## 2026-10-08 — Durable raw lab forms and atomic publication

**Agent:** GPT-6 via Codex; two GPT-6.1 Sol/xhigh read-only reviewers.
**Commits:** source in this commit; preceding accepted application `730b4d9`.

**Changed**
- 0.11.35/code51, additive0022: recoverable manual lab raw form, including
  invalid date/clock/number and pending range text. One snapshot/Scope/original
  token; latest input, CAS, atomic publication/retirement and idempotent replay.
- Preserve existing source/encounter/value notes/sub-minute time and soft edit
  history. Explicit comparison/rebase, pending clipboard exclusion, focused
  completion and stable native parent/header. No dependency/route/formula change.

**Verified**
- Recovery/time/comparison witnesses failed before correction. Four targeted
  suites/87 tests pass; full check128 suites/1,699 app tests and three workflows.
- Real SQLite fault rollback, stale/foreign/deleted context, older/full/invalid-FK
  restore and five-table observation; real date/range widgets/Scope latest-event,
  exit refusal/retry, background/remount, focused completion and retained callback
  guards. Import warnings corrected; normal pre-push checks must still run.

**Not verified**
- .35 exact-source CI/artifacts, native cold recovery/upgrade/publication yet;
  see validation-0.11.35.md. No physical A52s, power/low-space/performance/24-hour
  or whole-product acceptance. Last optional extra reviewer pass hit usage limits
  and is not counted. Existing completed reviews remain distinct.

**Open threads**
- Freeze/commit source; build/inspect both APKs and compare installed bytes.
  Preserve .34's4,049rows/40tables/25files on upgrade; run invalid raw lab cold
  recovery and keyboard-open publication/discard, independently verify exports.
- Then companion/doctor recovery, original-intent gates and safe orphan accounting.

**Gotchas**
- Old editor-recovery mocks watched separate lab queries. They now fail the
  actual combined snapshot; tests must follow the executed query, not bypass it.
- Root owns edits/checks; no native UI while concurrent builds/checks saturate
  the host. Preserve the earlier pressure ANR as unresolved, not host-only proof.

## 2026-10-08 — Native note-close and stopped draft voice acceptance

**Agent:** GPT-6 via Codex; two GPT-6.1 Sol/xhigh read-only reviewers.
**Commits:** application `730b4d9`; evidence in this commit.

**Changed**
- Recorded exact .34 CI/installed-byte and native acceptance; the preceding
  .33 header-only correction was insufficient, while stable native form parent
  fixes the repeated bounded Save-close reproduction. Added the contract to AGENTS.

**Verified**
- Full/pre-push check: 127 suites/1,670 app tests and three workflows; hosted
  CI37706082664 passed on exact application730b4d9. Signed QA package inspected
  and actual installed bytes match. No native dependency/schema change.
- Offline upgrade preserves 4,039 rows/40 tables/23 files. Actual legacy Save,
  stopped new voice, cold recovery and IME-open publication pass without crash.
- Seeded ready Save/discard refusal, explicit pending-copy+draft discard and
  cacheless recovery retaining newer text pass complete row/hash comparisons.
- Actual playback progresses 0:02 to0:05 and pauses. Final cold export preserves
  4,049 rows/40 tables/25 files exactly; integrity/FKs clean. Details in
  validation-0.11.34.md, synthetic evidence private.
- Exact-source signed owner arm64 APK built and inspected: code50/name0.11.34,
  required native libraries and unchanged signer. Available in dist/.

**Not verified**
- No physical A52s installation, acoustic output, active/pre-journal
  interruption, power/low-space/fault or
  24-hour/performance/full-product acceptance.
- A pre-upgrade .33 picker-focus ANR under concurrent host build/check pressure
  is preserved; exact cause remains unresolved. Later successful .34 trials
  do not prove pressure readiness or that the old ANR was solely host-caused.

**Open threads**
- Next raw manual lab recovery. Source review:
  no raw draft, hidden date/range text and unfenced late Back after Save ACK.
  Reuse current raw-form contracts and atomic clinical publication/retirement.
- Then companion/doctor form recovery/ownership, safe orphan accounting and
  remaining ledger gates. Playback across restore still needs a witness.

**Gotchas**
- Fast UI helper's apparent OK can accompany an aborted API36 test. Require
  an actual fresh nonempty XML; platform test-base jar and nested dump path
  matter on this unrooted AVD. Never swipe through an open IME or use off-screen
  absence as missing data; earlier failed QA setup attempts remain preserved.

## 2026-10-08 — Keep the note form's native parent stable during submission

**Agent:** GPT-6 via Codex; two read-only GPT-6.1 Sol/xhigh reviewers.
**Commits:** correction in this commit; previous application `94752a7`.

**Changed**
- 0.11.34/code50 pins the corresponding editable/completed note Columns as
  concrete native stacking parents. Saving's pointerEvents toggle must not
  reparent children during Android close. No SQL/schema/dependency/global UI change.
- Actual Column/View tests cover deferred publication/discard and failure/retry.
  Corrected earlier header-only causal language; recorded the failed .33 retest.
- Owner's updated delegation limit/model/reasoning is recorded in AGENTS/ledger.

**Verified**
- Exact .33 CI, signed APK identity, installed QA hash and in-place upgrade;
  4,039 rows/40 tables/23 files unchanged. Legacy Save still killed the process.
- Independent post-crash data comparison preserves every unrelated row/file and
  intended single publication. Correct data is not crash-free native acceptance.
- Two new native-parent witnesses fail before the fix; two suites/15 tests pass
  after. Full check passes: 127 suites/1,670 app tests and three workflow checks.
  Native acceptance checkpoints follow in validation-0.11.34.md.

**Not verified**
- .34 native close/voice recovery, physical A52s, audible playback, low storage,
  power loss, performance/24-hour native soak or complete product/P0 acceptance.

**Open threads**
- Build exact .34, inspect installed bytes, repeat legacy Save, new draft voice
  cold recovery/publication, seeded cacheless ready recovery and discard.
- Then manual lab/contact raw recovery and other ledger gates. No orphan deletion.

**Gotchas**
- Preserve both React ancestry and native flattening eligibility. Same header
  mount does not prevent layout-only Column children moving when pointerEvents
  changes. Native mock tests cannot execute Fabric's actual mount transaction.

## 2026-10-08 — Keep the completed note's native header mounted

**Agent:** GPT-6 via Codex
**Commits:** correction in this commit; prior application `f1a7e03`.

**Changed**
- 0.11.33/code49 retains the completed note's scroll host. Changing it remounted
  ScreenOptions and rewrote the native header during Back. No writer/schema/
  dependency/route change. Real screen/header regression tests replace the old
  string-host blind spot. AGENTS and architecture explain mounted ancestry.
- Recorded exact 0.11.32 CI/APK/upgrade and its failed native close separately.

**Verified**
- 0.11.32 native Save-close crash reproduced twice. Independent exports preserve
  original text/JSON/voice hash/time and intended publication with unrelated rows
  unchanged. Native acceptance is still failed, not rescued by correct SQL.
- Pre-fix real-header publication/discard witnesses fail; corrected two suites /
  15 checks pass. Full check: 127 suites / 1,670 app tests and three workflows.

**Not verified**
- Exact 0.11.33 CI, signed/inspected APKs and native correction/recovery pending
  here. No physical A52s, audible playback, performance/power/low-space or full
  product/P0 sign-off. 0.11.32 is not an accepted install candidate.

**Open threads**
- Freeze source, build/inspect both ABIs, verify installed bytes, native upgrade,
  old JSON voice publication, new draft stopped/cold voice, ready recovery and
  discard. Then raw manual lab/contact recovery and remaining async forms.
- Safe orphan-media accounting/cleanup: old-archive restore retains unrelated
  files and full backup includes them. Never delete bytes to make QA pass.

**Gotchas**
- Keep the header under the same React ancestors on close. Screen.scroll is
  structural, even if title/right-slot presence stay identical.
- UI dump can see loading or time out before restore ACK. Observe success fresh
  before dependent work. Dismiss the observed IME before automation swipes.

## 2026-10-08 — Journal new-note draft voices without overwriting recovered media

**Agent:** GPT-6 via Codex
**Commits:** implementation in this commit; native baseline application `d61b11d`.

**Changed**
- 0.11.32/code48 reuses the recording journal for new-note drafts. Canonical
  voice metadata survives text autosave, stays outside the clinical gallery and
  moves atomically with note/history/draft retirement. Pending jobs protect their
  parent; old JSON voices remain compatible. Original dataset admission spans
  IO; final submission freezes editing and late acknowledgment checks focus.
- Removed the unreferenced WeakMap staging helper; retained its identity check
  on the actual journal entry point. No migration/dependency/route/permission.
  Architecture and validation-0.11.32.md explain contracts and evidence boundaries.

**Verified**
- Pre-fix contract/actual-handler witnesses fail; final focused two suites / 29
  pass. Full check: 127 suites / 1,668 app tests and three workflows. Import-order
  warnings on touched files corrected before final lint/pre-push verification.
- `npm run db:generate`: no schema change; migration SQL/snapshots unchanged.
  Five open PR heads refreshed and unchanged; no remote PR action.

**Not verified**
- This exact source's hosted CI/APKs/native upgrade and note-draft recovery
  pending here. Prior 0.11.31 native evidence does not accept the new version.
- No physical A52s/audible playback, performance, power/low-space/OEM reminders,
  24-hour native soak or complete P0/product/clinical sign-off.

**Open threads**
- Build both signed/inspected ABIs from the final source; independently compare
  0.11.31-to-32 rows/files, cold draft voice and seeded ready recovery/publication.
- Then manual lab/contact raw recovery, other async forms and ledger gates.

**Gotchas**
- Recorder callbacks flush their text saver only, never their own SaveGroup.
  Canonical media cannot go in the full-shape text writer's stale voices array.
- Freeze only explicit final submission; newer typing during ordinary copying
  must still persist. Keep title and header-right presence stable during close.

## 2026-10-08 — Exact-source stopped capture and recovery acceptance

**Agent:** GPT-6 via Codex
**Commits:** docs in this commit; application `d61b11d` and `008d098`.

**Changed**
- Recorded actual 0.11.31/code47 CI, signed ABI packages, in-place upgrade,
  native stop/recovery/filing and independent complete row/media comparisons.
  No application code/feature/dependency change in this checkpoint.

**Verified**
- Final source full check: 126 suites / 1,638 app tests and three workflows;
  serialized detectOpenHandles passes without warning. Exact-source CI
  37679736687 succeeds including schema/migrations and Android bundle.
- Both ABIs/signatures/essential libraries inspected; installed x86_64 bytes
  match. Owner APK `dist/MedOS-0.11.31.apk` SHA-256 starts `8861f873f27d3d50`.
- Offline emulator in-place upgrade preserves 4,024 rows/40 app tables and all
  18 files. Actual Back-stop and manual-stop voices persist after cold reopen.
- Retained inbox current-route replacement works. Seeded ready recovery survives
  cold reopen without its cache; pending filing/reassignment refuse and preserve
  the picker. Retry and note filing preserve original owner, bytes and time.
- Final 4,035 rows/21 files contain only expected QA additions; cold reopen changes
  nothing. Integrity/FKs pass, crash buffer empty, no observed MedOS fatal/ANR.
  Full source/artifact/archive hashes and boundaries: validation-0.11.31.md.

**Not verified**
- Physical A52s, audible playback/live player progress, power/native SQL faults,
  low space/OEM reminders, performance or 24-hour native soak. The ready fixture
  is deliberately seeded. Prior 89.61% emulator jank remains an open gate.
- Draft-note stopped voice still lacks the journal/publication contract; manual
  lab/contact raw recovery, other async forms and product/clinical gates remain.

**Open threads**
- Next P0: draft-note voices, preserving raw text, ownership, pending publication,
  recovery/discard and legacy draft/backup compatibility; avoid just adding an enum.
- Finish remaining IMPLEMENTATION.md gates and physical shift/performance evidence.

**Gotchas**
- Default UIAutomator idle dumps can fail during live timers/restore animation.
  A fresh compressed dump actually drove the manual stop. The older API26 runner
  fails on API36 before capture despite an OK marker; do not count it as a pass.
- Private native evidence stays under validation-0.11.29; no synthetic archive,
  decoded patient rows or signing material is committed. Documentation-only
  commits do not require replacing the inspected application artifacts.

## 2026-10-07 — Keep pending capture recovery's patient destination fixed

**Agent:** GPT-6 via Codex
**Commits:** follow-up in this commit; base application `008d098`.

**Changed**
- Three real-SQLite witnesses expose reassignment during copying/ready/discarding,
  which strands recovery's original patient. Refuse that patch atomically while
  allowing newer text and normal assignment after save/discard. Same 0.11.31/code47,
  no schema/dependency/route change; the first APK is superseded.

**Verified**
- Corrected witness fixtures fail on all three states before the query fix.
- Base source CI 37677225740 passed; initial owner arm64 package/signature/libraries
  inspected. Five open PR heads remain unchanged; no remote PR action taken.
- Final full `npm run check` passes typecheck/lint/format, 126 suites / 1,638 app
  tests and three workflows. Corruption fixtures still exercise independent
  journal owner refusal using direct SQLite changes; no assertion was removed.

**Not verified**
- Final-source CI/rebuilt APK/native upgrade and recovery pending here.
- No physical phone/performance, power/low-space, note-draft voice or complete
  product/clinical sign-off. Prior parallel pre-push worker-exit warning needs
  a handles check; initial fixture missing a required name was not a defect witness.

**Open threads**
- Finish final-source checks/build and native recovery including pending assignment.
- Then draft-note recording/publication and remaining P0/physical-phone ledger.

**Gotchas**
- Do not use an earlier APK/CI run as final source. Emulator boot showed System UI
  and other OS startup failures under compilation load; Wait recovered the UI.
  Those boot/harness failures are not MedOS acceptance or a performance benchmark.

## 2026-10-07 — Durable quick-capture voice and original inbox actions

**Agent:** GPT-6 via Codex
**Commits:** application in this commit; baseline `059696a`; native acceptance pending.

**Changed**
- Quick capture uses existing recording_jobs; capture kind/media/job commit
  together. Empty cleanup and filing protect copying/ready/discarding voices.
- Writer, recorder, photo/Done, card actions and Today/full-inbox patient choices
  retain original dataset intent. Latest text survives native copying; late
  acknowledgment cannot navigate over a newer route. Picker failure/retry retains
  selection, duplicates are suppressed; stale recovery is explicit/local only.
- 0.11.31/code47; no schema/dependency/permission/route/backup/clinical change.
  Details and evidence boundaries are in validation-0.11.31.md.

**Verified**
- Seven query/writer, three screen, three card and five picker witnesses failed
  before their fixes; existing tests retained. Extended voice/recorder/recovery
  six suites / 122 checks and card/picker/read three suites / 58 checks passed.
- Existing media-editor stand-ins updated to the native navigation/journal-copy
  contracts; failed metadata/same-file retry/failed-close assertions still pass.
- Final `npm run check`: typecheck/lint/format, 126 suites / 1,635 app tests and
  three workflow tests pass.

**Not verified**
- Exact-source CI/APKs/native acceptance pending at this checkpoint.
- Physical phone, power/low-space/pre-journal interruption, draft-note voice,
  manual raw forms, whole-product/clinical/performance sign-off.

**Open threads**
- Finish exact-source software/build/upgrade/stopped-voice recovery evidence.
- Then draft-note journal/publication semantics and the remaining P0 ledger.

**Gotchas**
- Do not flush the recorder's own SaveGroup from its callback. Do not replace
  old input automatically after restore; original-token refusal and explicit
  local close are distinct from recovery on a fresh mounted inbox.

## 2026-10-07 — Exact 0.11.30 native round and archive checkpoint

**Agent:** GPT-6 via Codex
**Commits:** application `eb1979a`; this commit records acceptance evidence only.

**Changed**
- Updated validation-0.11.30 with exact-source CI/artifact hashes, in-place
  upgrade preservation and native 40-patient round evidence. No application change.

**Verified**
- Source CI 37656747034 success; signed arm64/x86 package/ABI/native libraries/
  version/signer inspected, installed x86 hash matched, owner APK unchanged.
- Upgrade preserves 4,023 rows/40 app tables/18 media files. Continuous native
  round reviews all 40 correct identities without process restart or observed
  MedOS crash; compact layout/font scales, handoff recovery, reorder and normal
  occasion Save pass. Cold shift shows all 40 reviewed.
- Independent final archive: 4,024 rows, only expected reviewed/text/occasion
  changes; 37 tables and every media hash unchanged, integrity/FK clean.

**Not verified**
- Physical A52s, smooth performance (emulator jank 89.61%), 24h native soak,
  power/low-space/OEM reminders, external message delivery or clinical sign-off.
- Deferred focus race has a software witness, not a new native race test.

**Open threads**
- Connect stopped quick-capture voices to existing recording_jobs first;
  protect empty cleanup and publication/filing atomically. Then note-draft
  voices/manual raw forms and the remaining ledger/physical-phone gates.

**Gotchas**
- Top-target helper needs an explicit label; calling it without one returns
  any visible node. ADB Ctrl+A/delete did not reliably clear a search field.
  Neither harness attempt is acceptance evidence. Early System UI boot ANR
  recovered via Wait. No app data was wiped and no real data/message was used.

## 2026-10-07 — Native heavy-shift findings and senior-review checkpoint

**Agent:** GPT-6 via Codex
**Commits:** application in this commit; baseline `1fb86ff`; native acceptance pending.

**Changed**
- Shift/round omit duplicate top safe area below their native header; bottom
  protection remains. Round/add-patient are direct; administrative shift actions
  are one inline options group without remounting pending handoff editors.
- Deferred occasion Save/discard checks original navigation focus before Back;
  a late permission/scheduling result cannot pop a newer route. The completed
  form stays readable, idempotent and has one explicit Close. Rule added to AGENTS.
- 0.11.30/code46; no schema/dependency/route/permission/native/backup/clinical change.
  Previous checkpoint evidence is in validation-0.11.29, current in 0.11.30.

**Verified**
- 0.11.29 source `1fb86ff`: CI 37647712032 success; signed arm64/x86 native
  library/ABI/version/certificate and installed-x86 hash inspected.
- Native 0.11.28-to-29 in-place upgrade: independent archives preserve 135 rows
  in 39 application tables and all 18 media hashes. Heavy fixture native restore
  and fresh full export preserve 4,019 rows/40 tables/18 files, integrity/FK clean.
- All 40 intended patient routes opened with correct identities and unchanged
  process id; no MedOS crash observed in this bounded run. Native invalid-date
  force-stop recovery/refusal, leap correction/next occurrence and sheet/copy pass.
- Deferred-reminder witness failed before correction; four targeted suites /
  40 checks pass after it, plus 11 occasion checks including stale completed close.
- Final `npm run check`: 124 suites / 1611 app tests + three workflows,
  typecheck/formatting and zero-warning lint. No source change after this gate.

**Not verified**
- Current 0.11.30 signed APK/native acceptance pending at this checkpoint.
- Physical A52s speed/scrolling, native 24h/OEM reminders, power/low-space
  interruption, clinical or whole-product/paper-replacement sign-off.
  Emulator jank was high; do not describe the app as proven smooth.

**Open threads**
- Build/inspect current APKs and finish isolated upgrade, compact layout,
  pending raw-occasion retention and round/save/close evidence before delivery.
- Durable pre-ack stopped draft/capture voices and manual raw forms remain P0.
  Other async forms need navigation-ownership review; wider product ledger stays open.

**Gotchas**
- Do not route elsewhere before native Save has acknowledged unless intentionally
  testing the late-navigation race. In native field tests, identify the exact
  observed input/hint, not a flattened ancestor containing a different field.
- Early boot System UI ANR and too-short restore polling were harness limitations,
  not accepted stable-startup/restore failures. No app data was wiped; no external
  message was sent. All fixtures/decoded media/signing logs are private/ignored.

## 2026-10-07 — Compact shift deck and recoverable Jalali occasions

**Agent:** GPT-6 via Codex
**Commits:** application `1fb86ff`; baseline `80dc57f`; later native evidence in validation-0.11.29.

**Changed**
- One watched shift/encounter/next-task snapshot, direct patient/task links,
  inline all-member search, compact Today deck, preserved hidden handoff editors
  and atomic accessible reorder. Root patient errors now retry in place.
- Raw occasion recovery/publication through additive migration 0021, original
  dataset intent and one Scope guard. Native failure stays a repairable reminder.
- Every message channel accessible; prepared/sent history and SQL retry are
  truthful and idempotent. Strict Jalali/raw-date handling avoids rollover/crash;
  lunar events default one-off. Greeting paragraphs remain intact.
- Two compatible transitive dependency patches; no new dependency, route,
  permission, framework, clinical formula or archive/key scheme. 0.11.29/code45.
- Senior review guide and execution ledger separate reviewability from release
  sign-off. Work performed solo; no PR remotely merged/approved/commented on.

**Verified**
- Clean baseline check: 118 suites / 1536 app tests + three workflows.
- First full post-change run found six integration failures, including missing
  reminder-failure feedback. Corrected recovery run: four suites / 106 checks.
- Full source run: 124 suites / 1608 app tests + three workflows; two import
  warnings corrected. Versioned full run repeated green with zero lint warnings.
- Final source check, including contact-title snapshot regression: 124 suites /
  1609 app tests + three workflows; typecheck/formatting and zero-warning lint.
- Tehran-timezone heavy/calendar/raw-occasion run: three suites / 54 checks;
  accelerated 24h/40-patient test has 960 tasks, 240 notes/480 versions, 1440
  lab values, exact handoff/reorder/scope, failure blocking and SQL restore.
- Migration regeneration reports no further schema changes. Audit refreshed:
  46 affected entries before / 44 after, critical count now zero; five
  underlying advisories remain, with exact paths/sources in validation-0.11.29.

**Not verified**
- Signed new APK, exact-source CI and native 40-patient/current-archive acceptance
  are pending at this source checkpoint; record executed results before delivery.
- Physical A52s, OEM/background reminder delivery, full native 24h soak,
  power/low-space/process-death matrix, clinical/tool or whole-product acceptance.

**Open threads**
- Finish current signed build/upgrade/heavy-record/cold-recovery/restore evidence.
- Durable stopped voices for new note/capture and manual lab/contact raw recovery
  remain P0 work; broader trash/moves/rich text/workbook/AI goals stay in the ledger.
- Remaining advisories need runtime/tool reachability review; decode 0.5.0 is
  ESM and cannot be blindly substituted into CJS query-string 7.

**Gotchas**
- Occasion initial read is one joined query from doctors, not the old occasion
  table read; retain failure assertions when updating cache stand-ins. Shift
  handoff now explicitly opens before typing; failed progress means unknown.
- Do not equate a debounce being staged with acknowledgment, an app opening
  with message delivery, or accelerated SQLite time with native battery/OEM time.
- The final full source gate includes the added contact-title snapshot check.
  Never modify source after APK bundling starts.

## 2026-10-07 — Keep patient overview failure distinct from missing records

**Agent:** GPT-6 via Codex
**Commits:** application `1165e52`; acceptance in this commit; baseline `a3136e7`.

**Changed**
- Freshly fetch/review all five unchanged open PR heads; dispositions unchanged.
- Overview/diagnosis/consult loading and failed reads no longer claim empty/zero.
  Retain rows/input and offer failure-only retry; use the shared admission clock.
- Resolve snapshot episode and orders in one joined/watched SQL statement;
  retain explicit historical scope and suppress unreliable cached success/totals.
- Correct architecture's blanket unchanged-portability claim; record witnesses
  and limits in validation-0.11.28. Version 0.11.28 / code 44, work performed solo.
  No dependencies/schema/clinical rules/routes/normal-path dialogs added.

**Verified**
- Clean baseline: 118 suites / 1515 app tests + three workflows; main CI
  `37583735329` success; same five GitHub heads, all still open/unmerged.
- Corrected witnesses typechecked then failed 16 / passed 27 on unchanged source.
- First post-fix two targeted suites passed 53 tests plus typecheck; two more
  cache/retry checks added afterward. Final full check passed typecheck, lint
  (zero warnings), formatting, 118 suites / 1536 app tests + three workflows.
- Normal source push-hook repeat passed; exact-source CI `37599737521`
  completed/success, including migrations and Android bundle.
- Signed arm64 owner APK passed version/code, ABI, signature and native-library
  inspection; same certificate as 0.11.27. Exact hash is in validation-0.11.28.
- Inspected x86_64 APK upgraded the owned API 36.1 AVD offline, without clearing
  data; installed hash matched. Independent fresh-archive comparison preserved
  all 39 application tables and 18 media files exactly.
- Native standing/A/B order scenario kept only standing + current B in overview
  and one-tap kardex; cold reopen retained it. Independent final archive checked
  original rows/media and episode ownership. Bounded crash log was empty.

**Not verified**
- Physical phone, complete shift timings, native failure/lifecycle matrix,
  stopped-draft voice/process interruption, clinical validation or completeness.

**Open threads**
- Compatible dependency patches, durable new-note/capture stopped voices,
  remaining raw recovery and measured offline shift. Revised PRs must pass
  their witnesses. Root patient-read retry remains a source-reviewed follow-up.

**Gotchas**
- Joined-read fault injection affects both timeline panel/value queries; retry
  expectations now reflect both. Invalid `phone` fixture, nullable narrowing and
  loose clock substring were corrected before the valid pre-fix evidence.
- The order projection must keep a real encounter join: subquery tables alone
  are not observed by useLive. No existing migration/backup scheme was changed.
- Initial pre-upgrade hierarchy was blank under concurrent compilation. After
  builds, a System UI ANR on the old installation resolved through Wait. Neither
  is attributed to new source or accepted as a screen/timing check. No data clear.
  Use absolute gradlew path on Windows. Source is frozen at `1165e52`; emulator
  artifact stays private, arm64 stays in dist, owned AVD stopped after acceptance.

## 2026-10-07 — Review all five PRs and keep clinical completion truthful

**Agent:** GPT-6 via Codex
**Commits:** application/audit `f6c9277`; acceptance/fixture correction `efd1ce1`;
goal-map completion in this commit. Baseline source `466a1a8`.

**Changed**
- Audited all five exact PR heads in an isolated integration; no remote merge,
  approval, closure or review comment. Block AI/referral as submitted; revise
  round/autocomplete. Findings/goal coverage/priorities in project-audit-2026-10-07.
- Port the useful answer lock only after SQL acknowledgment; retain retry,
  original lease/exit guard and separate saved-reply/navigation-failure feedback.
- Keep units and older-result age in the existing patient summary. Failed
  messenger preparation no longer claims an unperformed clipboard copy.
- Preserve synthetic PR witnesses/installer under docs/reviews/2026-10-07.
  Version 0.11.27 / code 43; no dependencies/schema/formula/permission change.
- Record independent archive/native and signed-artifact acceptance; preserve
  open dependency findings separately instead of applying framework downgrades.
- Keep explicit reorder/move goals visible in the audit, grounded in W02/W07
  and stored membership sort keys. No new reorder/transfer feature is claimed.

**Verified**
- Exact 0.11.26 source CI `37573104289` success; its push-hook check passed.
- Experimental integration: 123 suites / 1530 app tests + three workflows green.
- New PR probes: 24 failed checks / one passing rollback check; not 24 distinct
  bugs. Published installer reproduced the result and refused duplicate setup.
- Main finalized unchanged-source probes: seven failed / thirteen passed;
  after fixes all 20 targeted tests passed.
- Full final check: typecheck, lint (zero warnings), formatting, 118 suites /
  1515 app tests + three workflows, including the final checkout repeat. Fresh
  GitHub inventory confirmed the same five open heads and unmerged status.
- Exact application CI `37577506830` completed/success; normal source push-hook
  check passed. Signed x86_64/arm64 packages passed metadata, certificate and
  essential-library inspection; artifacts/hashes in validation-0.11.27.
- Offline native upgrade retained all 39 app tables/18 files exactly. Mounted
  answer after restore retained text and refused publication without changing
  those tables/files. Fresh answer/back/cold reopen left one answered row/event,
  empty drafts, exact 38 other tables and all files; integrity/FKs clean.
- Final corrected review fixtures typechecked before reproducing 24 failed /
  one passed / 22 skipped checks. Owned review worktree archived recoverably;
  owned emulator stopped. No physical-phone acceptance is inferred.

**Not verified**
- Physical phone, 40-patient timings, message/alarm delivery, stopped-draft voice
  interruption, power loss/low space, clinical validation or product completeness.
- Full exploit reachability for seven dependency advisories; none fixed here.

**Open threads**
- Take compatible shell-quote/source-map-js locked fixes with their own gates;
  trace five remaining advisory paths. Next durable stopped voices for new-note/
  capture drafts, remaining manual raw recovery, then the measured offline shift.
- Revised PRs must retain current original intent through acknowledgment; rerun
  review witnesses and meaningful native acceptance, not just old PR CI.

**Gotchas**
- Existing green tests did not detect invented NKDA, false requested status,
  wrong-episode/restore staging, hidden medication fields or autocomplete's stale
  ref. Witnesses are intentionally failing review fixtures, not ordinary CI tests.
- Older-result test wording was corrected to the existing calendar helper before
  the finalized unchanged-source probe. Do not add a parallel relative-date rule.
- Five initial fixture kinds were corrected from `inpatient` to `admission`;
  harness/type errors are not PR defects. Three UI-idle retries expired during
  restore before a fresh dump showed successful acknowledgment. A startup system
  Digital Wellbeing ANR was dismissed; neither issue is an app-crash finding.

## 2026-10-07 — Keep patient form intent through initial loading and acknowledgment

**Agent:** GPT-6 via Codex
**Commits:** application change in this commit.

**Changed**
- Capture original generation before loading patient/admission/discharge/follow-up/
  consult-answer forms; pass it to Autosave and fence manual publication, comparison,
  delayed load/adopt/discard, duplicate confirmation and mistaken-episode deletion.
- Keep loaded input after restore, including a missing patient. Companion Save
  uses latest fields and a submission ref; query atomically requires a live parent.
- Fence inline doctor/place creation; picker catches failures, retains query and
  suppresses duplicate creation. No new normal-path dialog/guard/dependency/schema.
- Version 0.11.26 / Android code 42. Work in this continuation was performed solo.

**Verified**
- Previous acceptance CI `37221081552` completed successfully on exact `b0a8ce6`.
- Clean-source baseline repeat: 114 suites / 1462 app tests + three workflows.
- 41 valid new witnesses failed on unchanged production source; six targeted
  suites / 80 tests passed after fixes. Separate picker repro found duplicate calls.
- Final full check: typecheck, lint (zero warnings), formatting, 117 suites /
  1507 app tests + three workflows. See validation-0.11.26 for separate gates.

**Not verified**
- Exact-source CI, signed packages and native acceptance pending below.
- Physical phone/API 26, stopped-voice interruption, power loss/low space,
  large records, clinical tool acceptance or whole-product completeness.

**Open threads**
- Owner now requests review of all five open PRs; preserve this source slice
  separately. Finish exact-source signed/offline native acceptance and independent archive
  preservation. Then durable stopped voices for capture/note drafts, manual
  lab/contact raw recovery and the remaining IMPLEMENTATION gates.

**Gotchas**
- Initial baseline hit one 5-second timeout; isolated case passed in 1.3 seconds
  and full unchanged-source repeat passed. No timeout was increased.
- An initial witness used the wrong episode-delete label; corrected before valid
  red rerun. Picker harness needed specific native default-export stand-ins; failed
  harness attempts do not count as defect evidence. QA stays ignored/private.

## 2026-10-04 — Accept signed 0.11.25 manual intent and preservation

**Agent:** GPT-6 via Codex
**Commits:** application `eb150a5`; acceptance record in this commit.

**Changed**
- Record exact signed/native evidence in `validation-0.11.25.md`; application
  source stayed frozen. No extra dependencies, dialogs or removal guards.
- Correct IMPLEMENTATION's outdated no-delegation footer to its current owner
  limit (at most two); root owned integration and all executed checks.

**Verified**
- 114 suites / 1462 app tests + three workflows; ordinary push-hook repeat and
  exact-source CI `37213357700` passed. Signed arm64/x86_64 packages inspected;
  installed emulator APK hash matched after data-preserving upgrade.
- Offline native old note pin/delete, follow-up completion, lab Save and viewer
  caption/delete/share refused. Actual outcome/lab/caption input remained.
- Independent full SAF export preserved all 39 app tables and 18 files exactly.
  Fresh pin/one history version, completion/outcome, caption and lab note persisted
  after cold reopen; 33 other app tables and every media file stayed unchanged.
- Final application crash buffer empty; emulator stopped before arm64 build.

**Not verified**
- Physical phone/API 26, all forms, actual native share/reminder delivery,
  stopped-voice interruption, power loss/low space or whole-product completeness.

**Open threads**
- Next bounded integrity work: patient/contact/admission/follow-up/consult-answer
  form intents and delayed reload/adopt/publication callbacks. Carry original
  ownership before first load and through awaits; retain raw input after restore.
- Then durable stopped voices for capture/note drafts and separate manual lab raw
  recovery. Remaining feature, performance, clinical and phone gates remain in
  IMPLEMENTATION; do not equate this release with a completed product.

**Gotchas**
- Initial CI watcher hit an EOF; direct API subsequently verified exact SHA success.
- Cold boot System UI ANR handled before acceptance. Restore busy dump could not
  idle; a later hierarchy confirmed completion. Follow-up/task share a description:
  select the observed follow-up reason and class; the ambiguous helper refused.


## 2026-10-04 — Preserve note, follow-up, viewer and lab-entry intent

**Agent:** GPT-6 via Codex
**Commits:** application change in this commit.

**Changed**
- Fence NoteCard pin/delete, FollowUpCard.perform, viewer caption/delete/share
  and LabEntry creation/update/paste with immutable inherited intent and awaited
  admission. Keep actual input on failure; suppress duplicate/early lab Save.
- Reuse existing prompt busy behavior. No new dialogs, guards, dependencies or
  schema; version 0.11.25 / Android code 41.

**Verified**
- Clean baseline: 111 suites / 1421 app tests + 3 workflows.
- Before fixes, 30 valid witnesses failed on unchanged production: stale writes,
  lost caption/missing-panel input and absent acknowledgment exclusion.
- Four targeted suites / 43 tests passed after integration. Two independent source
  reviews found no blocker; root performed integration and checks.
- Final `npm run check`: typecheck, zero-warning lint, formatting, 114 suites /
  1462 app tests plus three workflow tests. Diff whitespace passed.

**Not verified**
- Exact-source CI, signed artifacts and native acceptance pending below.
- Physical phone/API 26, every form, stopped-voice interruption, power loss,
  low space, large datasets or whole-product completion.

**Open threads**
- Finish exact-source signed/offline native acceptance and independent archive
  preservation. Then patient/admission/follow-up/consult-answer form intents,
  durable stopped voices for capture/note drafts and remaining product gates.

**Gotchas**
- Synchronous useLive stand-ins require explicit retained-screen refresh for a
  missing restored lab panel. Caption lease witnesses must release acknowledgment
  even when the unfixed prompt already disappeared. Neither is device evidence.


## 2026-10-04 — Accept signed 0.11.24 descendant intent and preservation

**Agent:** GPT-6 via Codex
**Commits:** application `f055cbc`; acceptance record in this commit.

**Changed**
- Record exact signed/native evidence in `validation-0.11.24.md`. Application
  source remained frozen during builds; no dependencies or UI added.

**Verified**
- 111 suites / 1421 app tests + 3 workflows, ordinary push-hook repeat and
  exact-source CI `37201713147` passed. Both signed ABI packages inspected;
  pulled installed x86_64 hash matched after data-preserving upgrade. Arm64 built.
- Offline native SAF restore: composer opened late under old root refused
  publication and retained actual service/question. Old task checkbox refused.
  Independent seven-chunk export preserved all 39 app tables and 18 files exactly.
- Native renewal replaced the old root; fresh consultation/request status survived
  force-stop/reopen exactly once. Final app crash buffer empty.

**Not verified**
- Physical phone/API 26, every card/form, camera/voice interruption, low space,
  power-loss durability, large-dataset performance or complete product acceptance.

**Open threads**
- Next: NoteCard pin/nested delete and FollowUpCard.perform generation fences.
  Test complete note/version rows and retained completion outcome; keep admission
  through audit and native reminder acknowledgment. No new UI/guard needed.
- Then media viewer delete/caption, lab entry, remaining unscoped forms and durable
  capture/note-draft stopped voices. See IMPLEMENTATION for broader feature gates.

**Gotchas**
- Cold boot showed a System UI ANR. Restore briefly prevented an idle hierarchy
  read. A clipped publication button was rejected by the QA helper; fresh scrolling
  revealed it. No failed tool attempt was treated as a result.
- The source archive is accepted 0.11.23; comparison precedes deliberate fresh
  consultation mutations. Signing material and synthetic QA stay ignored/private.

## 2026-10-04 — Fence retained patient descendants and raw draft actions, 0.11.24

**Agent:** GPT-6 via Codex
**Commits:** application and decision record in this commit.

**Changed**
- Scope generation inheritance closes late-mounted child authority after restore.
  Task/consult/schedule savers and manual publish/load/adopt/discard retain original
  tokens; clean flush cannot authorize restored rows. Schedule opening/retry fenced.
- Direct order/task/Undo/consult/star/contact/imaging/panel/media actions fenced.
  Undo survives row unmount with its old token; capture leases span native/file/DB
  acknowledgment. No extra normal-path UI or dependency. Version 0.11.24 / code 40.

**Verified**
- 33 valid pre-fix witnesses failed on unchanged 0.11.23 application source;
  targeted final nine suites / 131 tests passed. Two independent source reviews
  found no remaining blocker in this patch; reviewers ran no tools/checks themselves.
- Final `npm run check`: typecheck, lint without warnings, formatting, 111 suites /
  1421 app tests plus three workflow tests. Diff check passed; lock versions scoped.
- Final full source gates and signed/native evidence: see `validation-0.11.24.md`.

**Not verified**
- Physical phone, every patient action/form, durable stopped voices, native
  interruption/low-space or whole-product completeness. Tokens are process-local.

**Open threads**
- Fence note-card pin/delete, follow-up card actions, media viewer delete/caption,
  lab entry and remaining unscoped forms. Then durable capture/note-draft voices.
- Do not invert imports: dataset-intent imports Scope, so Scope/removal guard must
  continue using low-level dataset-write instead of importing dataset-intent.

**Gotchas**
- Four initial draft harness TypeErrors were corrected before valid red witnesses
  were rerun; see validation record. Full typecheck caught a missing required
  source in the new lab test fixture; fixed as manual. No production contract relaxed.
- Test observer globals are assigned in effects after commit, not during render.

## 2026-10-04 — Accept signed 0.11.23 patient renewal and preservation

**Agent:** GPT-6 via Codex
**Commits:** application `645a2f3`; acceptance record in this commit.

**Changed**
- Record exact signed/native evidence in `validation-0.11.23.md`. No application
  changes after `645a2f3`; QA files and signing material stay private.

**Verified**
- Source gates: 109 suites / 1378 app tests + 3 workflows. Exact-source hosted CI
  `37156228486` passed. Both signed ABI packages inspected; installed x86_64
  hash matched after an upgrade preserving app data. Owner arm64 APK built.
- Offline synthetic SAF restore retained actual unsaved vital input. Stale Save
  refused; renewal cancellation retained input; confirmed native targeted replace
  produced a fresh root. Header Edit and Back worked without a MedOS crash.
- Independent seven-chunk export comparison preserved all 39 application tables
  and all 18 files exactly. After that comparison, a fresh vital save survived
  force-stop/reopen. Final application crash buffer empty.

**Not verified**
- Physical phone/API 26 UI, native diagnosis failure prompts, interruption/low
  space, every remaining descendant action, or whole-product completeness.

**Open threads**
- Fence direct order/task/Undo/consult/lab/media/contact/star/imaging callbacks and
  raw-draft publish/comparison/load/discard. A late-mounted child in a retained
  stale Scope must inherit its original generation, not acquire current authority.
  Then finish durable stopped voices for capture/note drafts and feature gates.

**Gotchas**
- Cold emulator boot showed System UI/Digital Wellbeing ANRs before acceptance.
  Restore briefly prevented idle hierarchy dumps; completion was later observed.
  The shell airplane broadcast was refused; connectivity command verified enabled.
- The actual retained SAF folder is `Download/MedOSQA/`. Do not assume another
  spelling; select archives using observed hierarchy and verified source hash.

## 2026-10-04 — Renew stale patient workspaces explicitly and preserve manual input, 0.11.23

**Agent:** GPT-6 via Codex
**Commits:** application and decision record in this commit.

**Changed**
- Stale-only patient renewal retains loaded/raw input until explicit confirmation.
  Per-dialog token, generation and route ownership guard targeted replacement;
  the old always-on guard stays registered. Initial-read/empty roots can recover.
- URL-tab changes use the Scope fence; manual scoped actions retain write admission
  through awaits. Vital/diagnosis mutations keep immutable tokens. Diagnosis prompt
  text survives failed acknowledgment; Add/Submit suppress duplicate input.
- Version 0.11.23 / code 39; no dependency, migration, permission or archive change.

**Verified**
- Baseline `npm run check`: 108 suites / 1356 app tests + 3 workflows; previous
  acceptance commit CI `37153996974` passed. Sixteen initial new witnesses failed
  on `90a6f47`, after correcting harness issues. See `validation-0.11.23.md` for
  final gates before release acceptance.
- Final `npm run check`: typecheck, lint without warnings, formatting, 109 suites /
  1378 app tests + 3 workflows. Targeted 41 handler tests and diff check passed;
  two final independent source reviews completed after correcting review findings.

**Not verified**
- Signed/native/phone acceptance of this patch until evidence is recorded.
  Mocked navigation and SQLite tests do not establish native guard/header safety.

**Open threads**
- Finish remaining direct manual and raw-draft immutable-token fences, then durable
  quick-capture/draft-note stopped voices. Explicit renewal closes local input only;
  it must never rebase an old callback or imply every root action is already fenced.

**Gotchas**
- Source/target-owned navigation is necessary: global router.replace queues an
  untargeted action. A shared dialog boolean also lets a cancelled callback consume
  a later confirmation; the per-dialog token prevents that.
- The first full run hit one new test's cold-worker 5 s timeout; its actual-Modal/
  SQLite file has a bounded 15 s budget. Edited imports were corrected separately.

## 2026-10-04 — Accept signed 0.11.22 native repair and exact preservation

**Agent:** GPT-6 via Codex
**Commits:** application `846bce1`; acceptance evidence in this commit.

**Changed**
- Record exact-source CI, signed artifacts and actual offline synthetic restore/
  SAF export. No application changes after `846bce1`.

**Verified**
- Source/push gates: 108 suites / 1356 app tests + 3 workflows. Exact-source CI
  `37149450106` passed, including migrations/export. Both signed ABI packages
  inspected; installed x86_64 hash matched after `-r` upgrade from 0.11.21.
- Real native repair of obsolete indexes, wrong normal/high flags and missing
  legacy history. Independent seven-chunk decode compared all 39 application
  tables: only specified derived changes, all other clinical fields/history and
  18 media files/14 voices preserved. Cold lab display and fresh Edit opened;
  application crash buffer empty. See `validation-0.11.22.md`.

**Not verified**
- Phone/API 26 on this version, injected native write race/rollback, power loss,
  low space, large data and all clinical flows. Reviewers supplied useful partial
  comments, then hit usage limits; no final independent approval.

**Open threads**
- Native reproduction: a retained patient root's header Edit rejects after restore
  because its Scope still holds the old generation. Fix explicit fresh-workspace
  renewal together with pending manual/draft input and old callback fencing.
  Never auto-remount using `group.unsaved` alone: vital/diagnosis raw input can be
  unregistered, and a saved draft can still be unpublished.
- Remaining manual/raw-draft immutable tokens, then durable capture/draft-note
  stopped-voice journals. Preserve text; never rebase old mutation callbacks.

**Gotchas**
- Version-only generated Gradle stamp was checked/synchronized, avoiding prebuild;
  artifacts inspected afterwards. Builds used the exact frozen application source.
- Cold System UI non-response resolved with Wait. Prompt Back with no software IME
  opens discard confirmation; continue retained the QA passphrase. Busy dump idle
  failure is not restore failure; read actual completion from a later hierarchy.
- No new feature, dependency, migration, route, permission or archive/key scheme.

## 2026-10-03 — Keep search/lab/history repair on one current snapshot, 0.11.22

**Agent:** GPT-6 via Codex
**Commits:** application and decision record in this commit.

**Changed**
- Move current row/related-name reads into each search rebuild's synchronous
  write transaction. Reflag labs and backfill legacy versions as atomic passes.
  Preserve clinical fields/timestamps and all existing history. Version/code
  0.11.22/38. No UI, dependency, route, permission, migration or archive change.

**Verified**
- All 21 finalized real-SQL witnesses failed on pinned `02d2432`: twelve search
  entry points, five related-name paths, corrected lab flag, parallel baselines
  and later lab/history SQL failures. Owned source restored byte-for-byte.
- Full `npm run check`: 108 suites / 1356 app tests + 3 workflows, all gates green.
  Root reviewed runtime diff and tests. See `validation-0.11.22.md`.

**Not verified**
- Exact-source CI, signed 0.11.22 packages and native acceptance pending.
- Physical phone, large-data responsiveness, power/low-space and whole restore
  housekeeping. Repairs are per feature/pass, not one global transaction.
  The two existing reviewers hit their usage limit; no final reviewer approval.

**Open threads**
- Finish 0.11.22 exact-source artifact/native gates, then remaining manual/raw-
  draft token fences and fresh capture on retained root screens after restore.
- Durable quick-capture/draft-note stopped-voice journals follow. Keep pending
  values visible; never rebase old callbacks or delete historical baselines.

**Gotchas**
- Test search predicates need `and(...matchesSearch(...))`; afterEach must return
  void. Scoped ESLint uses mobile cwd; Prettier always uses repo root.
- Synchronous repairs prevent yield races but large-dataset duration is unmeasured.

## 2026-10-03 — Accept signed 0.11.21 native restore and stale-note preservation

**Agent:** GPT-6 via Codex
**Commits:** application `4ecb0d7`; acceptance evidence in this commit.

**Changed**
- Record exact-source CI, signed package identities, native stale-note navigation
  and independent full-archive preservation in `validation-0.11.21.md`.
  No application source changes after `4ecb0d7`.

**Verified**
- Source push: 107 suites / 1335 app tests + 3 workflows; all gates green.
  Exact-source CI `37143560846` passed, including migrations and Android export.
  Signed arm64/x86_64 packages inspected; native installed hash matched.
- Offline isolated-emulator `-r` upgrade. Actual old-archive restore preserved
  mounted same-ID note text, disabled Save and offered working review/local-only
  close. Independent SAF export/decryption compared all 39 application tables
  and 18 media files exactly, including 14 old voices. Cold note reopened with
  restored text and fresh enabled Save; application crash buffer empty.

**Not verified**
- Physical phone/API 26 on this version, native order/dialog/write-race coverage,
  power loss, low space, active/pre-journal media recovery and all clinical flows.
- Other manual forms/raw-draft conflict actions and unleased async continuations
  remain unfenced. Post-commit housekeeping permits new ordinary intents.
  Final reviewer attempts hit their usage limit; root owns the checks/review.

**Open threads**
- Reproduce source-reviewed races in search reindex, lab reflag and baseline
  version repairs, then make their actual read/write units synchronous/atomic.
- Extend immutable dataset tokens and input retention to remaining manual/draft
  actions; cover fresh capture on retained root screens after restore. Existing
  raw-form `seed.generation` is a UI reset counter, not the dataset generation.
- Durable quick-capture/draft-note stopped-voice journals remain next media work.

**Gotchas**
- Native restore took longer than the first bounded UI poll: completion was read
  from a fresh hierarchy, never inferred from the prompt disappearing.
- Windows prebuild `EBUSY`: stop matching Gradle daemon and launch from a parent
  directory; generated build junction targets must be verified explicitly.
- Cold emulator System UI non-response was resolved with observed Wait; separate
  it from app crashes. No new dependency/route/migration/permission/key scheme.

## 2026-10-03 — Fence database replacement and stale note/order intents, 0.11.21

**Agent:** GPT-6 via Codex
**Commits:** application and decision record in this commit.

**Changed**
- Reject ordinary SQL before restore commits; use revocable injected restore
  authority on the same connection. Guard native preparation, prepared execution,
  raw batches and public `$client`; never log SQL/parameters.
- All Autosave writers keep their original generation and an async admission
  lease. Stale note/order forms retain input; their write/publish/discard and
  existing-record voice callbacks reject replacement, including old dialogs.
  Confirmed stale exit abandons local state only. Version/code 0.11.21/37.

**Verified**
- Original ordinary-write witness failed on the old source. Full `npm run check`:
  107 suites / 1335 app tests + 3 workflow tests, typecheck/lint/format green.
- Real migrated-SQL import, actual mounted editor/voice/navigation handlers,
  installed Expo driver with native stand-ins and failure/lease boundaries.
  Root reviewed source; reviewers supplied earlier findings, but final reviewer
  attempts hit their account usage limit and supplied no final approval.

**Not verified**
- Exact-source hosted CI, new signed APKs and native acceptance still pending.
- No physical phone. Live/native behavior is not proven by synchronous mocks.
- Other manual forms/raw-draft conflict handlers and unleased async continuations
  remain unfenced. New intents can write during post-commit housekeeping.

**Open threads**
- Finish 0.11.21 artifact/native gates and record exact identity/preservation.
- Extend immutable tokens to remaining manual writes and confirmed draft actions;
  then durable quick-capture/draft-note voice journals before acknowledgement.
  Keep pending values visible; never rebase an old callback to today's generation.

**Gotchas**
- Prepare-time checks alone miss already-prepared SQL; logger execution checks
  alone miss PRAGMA preparation. Need both plus the raw allowlisted facade.
- Commit generation outside media rollback catch, before awaits. Restore factory
  failure must release both reservations. Scope is pre-commit, not whole restore.
- Retained EditGate seed uses state, not render-time ref mutation. No new route,
  migration, dependency, permission or archive/key scheme. See validation-0.11.21.

## 2026-10-03 — Accept signed 0.11.20 photo capture and cancelled lab picker

**Agent:** GPT-6 via Codex
**Commits:** application `af117a6`; acceptance evidence in this commit.

**Changed**
- Record exact-source CI, signed APK/installed identity, real picker flows and
  independent SQL/media comparisons in `validation-0.11.20.md`. No app changes.

**Verified**
- Normal source push: 103 suites / 1317 app tests + 3 workflows; typecheck/lint/
  format green without warnings. Exact-source CI `37135424428` passed, including
  unchanged migrations and Android export. Both signed ABI packages inspected.
- Offline isolated-emulator `-r` upgrade; installed package hash matches. Real
  lab picker cancel created no panel; verified SAF archive retained all 39
  application tables and 15 old media files exactly against accepted 0.11.19.
- Real gallery clinical-photo publication added one correct attachment and only
  three media files, preserving every old row/file. Original PNG bytes matched
  source; JPEG/thumbnail decoded; all 14 prior voices decoded unchanged. Native
  route reopened after force-stop; application crash buffer empty.

**Not verified**
- Phone/camera/permission denial, active-picker native maintenance refusal,
  natural interruption, durable/atomic photo publication, all clinical workflows.
- Ordinary clinical writes during restore and stale mounted editors after
  replacement remain concrete source-reviewed defects; do not call them safe.

**Open threads**
- Next: clinical-write admission and dataset-generation fencing together, with
  retained stale input for explicit recovery. Add witnesses for a write during
  restore's file stage and an old note/order editor after same-ID replacement.
- Then quick-capture voice journal before new-note draft targets, with atomic
  kind/job acknowledgement and pending move/filing/cleanup guards. Draft voice
  references must survive whole-field text autosaves and reopen the original UUID.
- Empty lab panel after storage failure, original-before-crop, other raw forms,
  40-patient performance, clinical review and physical-phone evidence stay open.

**Gotchas**
- A deeplink from an open picker allowed backup; it did not establish overlapping
  active-picker refusal. The software lease witnesses are the evidence for that.
- Emulator System UI cold-boot nonresponse was separate from the app. Run signing
  inspection through `android-env.js`; direct invocation lacks Java on this host.
- Last generated build is x86_64; the inspected arm64 owner APK is separate in
  `dist/`. Inspect every ABI switch and clean only generated app build if needed.

## 2026-10-03 — Exclude whole photo jobs from backup and restore

**Agent:** GPT-6 via Codex
**Commits:** acceptance `a78215c`; photo implementation in this commit.

**Changed**
- 0.11.20/code 36: photo capture reserves before permission/picker; direct
  storage also reserves, snapshots values and checks live targets. Leases last
  through all attachment acknowledgements. No schema/dependency/new route.
- Lab photo callback owns picker/panel/metadata together, catches picker errors
  and ignores duplicate callbacks while pending; cancel creates no panel.
- Record contracts, limits and source witnesses in `validation-0.11.20.md`.

**Verified**
- Finalized witnesses on original `a78215c` handlers: 2 suites / 11 failures,
  4 passes. Fixed handlers: all 15 pass, including a deferred acknowledgement
  after a real SQL insert. Reviewer's witness cleanup concern corrected.
- Full check passed: 103 suites / 1317 app tests + 3 workflows, typecheck/lint/
  format green. Test MIME type/formatting corrected; import-order warning
  cleaned before final push gate. Two source reviewers found no implementation
  blocker; they ran no tests/builds/native tools.
- Prior acceptance CI `37134013637` passed at exact `a78215c`.

**Not verified**
- 0.11.20 hosted/build/native gates yet; phone/native picker timing, natural
  interruption, durable/atomic photo publication, ordinary writes or stale editors.

**Open threads**
- Finish current hosted/artifact/native picker-cancel/import and preservation gates.
- Then clinical-write admission and dataset-generation fencing together; preserve
  stale input for explicit recovery. Do not solve it by silently flushing/remounting.
- Quick-capture journal before new-note draft voices; atomic acknowledgement and
  pending-job reassignment/filing/cleanup guards are necessary. Raw manual forms,
  original-before-crop, 40-patient performance and physical-phone evidence remain.

**Gotchas**
- Lab panel creation precedes photo storage; later storage failure can still
  leave an empty panel. This lease is not a transactional panel/file journal.
- Root/native stand-ins prove callback/exclusion contracts, not provider behavior.
  Keep actual signed artifacts, hosted CI and phone acceptance separate.

## 2026-10-03 — Accept 0.11.19 restore and upgrade on isolated emulators

**Agent:** GPT-6 via Codex
**Commits:** application `059c686`; acceptance evidence in this commit.

**Changed**
- Record exact-source CI, signed packages, installed hashes and independent
  native backup comparisons in `validation-0.11.19.md`; no app source changes.
- Next source review identifies photo jobs outside maintenance exclusion, writes
  during restore, and stale loaded editors. These remain open, not accepted.

**Verified**
- Normal push/full gate: 101 suites / 1302 app tests + 3 workflow tests; hosted
  source CI `37130150766` green, migrations unchanged and Android bundle passed.
- Signed arm64/x86_64 packages and installed x86_64 hashes. Offline actual API 26
  SAF restores of 0.11.17/18 passed; wrong key preserved prior data. Independent
  comparisons retained all source clinical fields/media; only native reminder
  id repair and one exact known prior unreferenced QA file were allowed.
- Modern offline `-r` upgrade/full SAF archive preserved all 39 application
  tables and 15 media files exactly. All 14 referenced restored/modern voices
  fully decoded; SQLite integrity/FK checks passed. No new voice was added.

**Not verified**
- Physical phone, active/pre-journal interruption, natural power/low space,
  ordinary writes/stale editors/photo work versus restore, complete clinical flows.

**Open threads**
- First exclude the whole photo picker/store/metadata job (including LabsTab's
  panel creation) from file maintenance. Then fence ordinary writes and stale
  mounted editors together; a temporary busy check alone is insufficient.
- Extend voice recovery to quick captures before new-note drafts. Captures need
  atomic kind/job acknowledgement and pending-job move/filing/empty-cleanup
  guards. Draft voices need references independent of whole-field text autosaves.

**Gotchas**
- API 26 restore compares clinical fields separately from native reminder IDs;
  owned unreferenced prior media is retained, not implicitly purged.
- Modern install initially refused while Android was still booting; retry after
  boot succeeded without reset. Its System UI cold-boot dialog was separate from
  MedOS. Keep heavy checks/builds/native QA sequential and UI automation isolated.

## 2026-10-03 — Repair API 26 backup reading and enforce null recording owners

**Agent:** GPT-6 via Codex
**Commits:** prior application `2adbc75`; implementation/evidence in this commit.

**Changed**
- 0.11.19/code 35: accept only exact or observed authenticated AES capacity
  output, retaining real trailing zeros; no backup/key/native dependency change.
- Recording transitions/publication compare canonical patient including null.
  This closes a future generic capture race; draft/capture UI is still separate.
- Record 0.11.18 artifact/modern native/pre-ack recovery and cancellation evidence.
  Current delegation limit is two; both reviewers were read-only, integration
  and native verification stayed with the primary agent.

**Verified**
- Prior source/pre-push: 101 suites / 1290 app tests + 3 workflows; exact-source
  CI `37125837796` succeeded. Signed packages and installed hash passed.
- Offline modern upgrade, Stop/Back, post-ack cold reopen and full SAF archive:
  37 tables/12 old attachments/13 old media preserved; 14 referenced voices
  decoded. Native controlled SQL rejection, pre-ack process stop, cache-free
  recovery and explicit cold-open cancellation passed on isolated API 26.
- Native API 26 JCA probe reproduced extra capacity; nine software witnesses
  failed before these fixes with 82 other cases passing. Initial green targeted
  run: 3 suites / 91 tests. Final full check: 101 suites / 1302 app tests + 3
  workflows, typecheck/lint/format all green.

**Not verified**
- 0.11.19 artifact/hosted/native gates yet, physical phone, natural power/low-space
  and complete ordinary-write/editor-versus-restore exclusion.

**Open threads**
- Finish 0.11.19 push/hosted/build/native old/current restore and preservation.
  Then durable draft/capture targets, remaining manual forms and media/restore work.

**Gotchas**
- API 26 restore on 0.11.18 is a confirmed reader defect, not successful restore.
  Fault tests used an explicitly seeded synthetic patient after that failure.
- Sequential builds/checks avoid host OOM. Root QA helpers need correct app DB
  labels and isolated UI automation; helper failures are not product failures.

## 2026-10-03 — Journal stopped voices for existing records

**Agent:** GPT-6 via Codex
**Commits:** implementation in this commit; hosted/artifact/native gates pending.

**Changed**
- Persist UUID, exact destination and source fingerprint before native copy;
  verify destination, atomically acknowledge attachment/checksum/job and recover
  without cache after verified staging. Migration 0020; version 0.11.18/code 34.
- Failure-only recovery on the original record/existing inbox and a compact Today
  entry. The active recorder owns awaited Retry/confirmed Discard; cleanup protects
  clinical/draft references and remains retryable. No new route/dependency/permission.
- Confirmed discard of a timed-out native completion clears only that unconfirmed
  capture; failed metadata handoffs still require the parent's cleanup contract.

**Verified**
- Baseline 99 suites / 1249 app tests + 3 workflows. Two real-handler identity
  witnesses failed before implementation; prior 12 cases passed.
- Final `npm run check`: 101 suites / 1290 app tests + 3 workflows green.
  Related regression: 6 suites / 136 tests. Missing-completion discard failed
  before the fix and now passes; this is handler evidence, not a native failure.
- Schema regeneration has no changes; earlier migrations remain untouched.
- Prior evidence `fe9c382` pushed; exact-head CI `37121205308` succeeded.

**Not verified**
- Hosted/artifact/native gates, physical phone, native pre-ack interruption,
  power/low-space or full ordinary-write/editor-versus-restore exclusion.

**Open threads**
- Finish current gates/native acceptance. Extend the journal to draft-note and
  quick-capture targets with their own conflict/publication contracts; other raw
  forms, original-before-crop and full dataset/clinical acceptance remain open.

**Gotchas**
- Source confirmation is still 0.11.17's SDK latch. The journal starts afterwards.
- Source/destination verification must compare content, not filename or size alone.
- A native duration formatter import affected read-error stand-ins; keep it pure.

## 2026-10-03 — Verify native 0.11.17 Stop, Back and archive preservation

**Agent:** GPT-6 via Codex
**Commits:** application `8dfa56e`; evidence in this commit.

**Changed**
- Pin exact-source CI, signed arm64/x86_64 artifacts, installed hash and bounded
  offline native acceptance in `validation-0.11.17.md`. No application change.

**Verified**
- Full source/pre-push gates: 99 suites / 1249 app tests + 3 workflows; exact-source
  CI `37119017970` succeeded. APK ABI/libraries/version/signature passed.
- Emulator upgrade without reset; manual Stop and active system Back each added
  one voice. Post-ack cold reopen retained 12; new voice playback/Stop observed.
- Independent full SAF archive authentication, integrity/FK and full audio decode
  passed. 37 other tables, 10 old attachments and 11 old media match exactly;
  precisely two new voices/files, original WAV unchanged, no new orphan.

**Not verified**
- Physical phone, native stop-error injection, missing/delayed terminal events,
  pre-ack process death/power/low-space and actual concurrent maintenance/restore.

**Open threads**
- Durable stopped-voice UUID operations/recovery first. Ordinary writes/old
  editors/photo jobs versus restore, raw manual forms, original-before-crop and
  broader clinical acceptance remain open. Retain the old empty orphan as evidence.

**Gotchas**
- QA scrolling and cold-loading frames temporarily hid the count. Settled native
  UI plus independently archived SQL confirmed it; this was not data loss.

## 2026-10-03 — Require native completion before acknowledging a voice

**Agent:** GPT-6 via Codex
**Commits:** implementation in this commit; native/artifact gates pending.

**Changed**
- Consume expo-audio terminal completion/error instead of trusting resolved stop
  and cached URI. A pure latch correlates the prepared file, retains errors and
  waits up to five seconds. Late confirmation retries the same stopped capture.
- Keep maintenance excluded through confirmation and acknowledgement; failed
  native recordings require explicit confirmed discard on the same control.
  Retain one route guard. Version 0.11.17 / code 33; no dependency/schema/permission.

**Verified**
- Baseline full gate: 98 suites / 1229 app tests + 3 workflows. Four new recorder
  witnesses failed while 24 prior cases passed. Fixed related gates: 5 suites /
  90 tests, including timeout/late retry, native errors, confirmed discard and
  unmount settlement. See validation-0.11.17.md for the contract and limits.
- Full current-source `npm run check`: 99 suites / 1249 app tests + 3 workflows,
  including typecheck, lint and formatting.
- 0.11.16 evidence commit `903d195` is pushed; exact-head CI `37117584115` succeeded.

**Not verified**
- Hosted CI, current APK/native success/error behavior, physical phone,
  pre-ack process death/power/low-space or native concurrent restore/maintenance.

**Open threads**
- Finish current gates/artifacts and native Stop/Back/archive acceptance, then
  durable stopped-voice UUID recovery. Dataset/ordinary-write/old-editor restore
  exclusion, raw forms and original-before-crop remain open.

**Gotchas**
- Android stop can resolve after RuntimeException; its terminal event owns success.
- Retain the initial SDK listener contract in stand-ins. A fake-clock React
  microtask is not a leaked completion timeout; do not clear actual deadlines.

## 2026-10-03 — Verify 0.11.16 upgrade, chart and acknowledged voice backup

**Agent:** GPT-6 via Codex
**Commits:** application `3204076`; evidence in this commit.

**Changed**
- Pin signed APKs, exact-source CI, installed hash, bounded offline native cases
  and independent archive/data preservation in `validation-0.11.16.md`.
- Record the installed SDK's resolved-stop/terminal-error path as an uncovered
  contract. No application, dependency, schema or permission change here.

**Verified**
- Full source gate: 98 suites / 1229 app tests + 3 workflows; exact-source main CI
  `37072631672` succeeded. Owner/emulator APK libraries, signature, version/ABI
  and emulator installed hash; upgrade retained data without reset.
- Native pulse chart endpoint dates fit at font scales 1.0/1.6. Manual Stop and
  tab exit each added one voice; post-ack cold reopen retained ten and playback
  state/Stop worked. Old/new vital rows survived cold reopening.
- Native SAF archive: five authenticated chunks; integrity/FKs pass. 36 other
  tables, two old vitals, eight old attachment rows and nine old files exact;
  one new vital/two new voices. Ten referenced audio files fully decode.

**Not verified**
- Physical phone, pre-ack process-death/power/low-space, native stop-error
  injection, Back/gesture exit or restore during recording. The auto-backup
  probe finished before observed recording and proves no actual overlap.

**Open threads**
- First cover `expo-audio` terminal error/completion, then durable stopped-voice
  UUID recovery. Dataset/ordinary-write/old-editor restore exclusion, remaining
  raw forms and original-before-crop remain open. Do not claim project completion.

**Gotchas**
- Wait for the query's count, not just its recorder button, on cold launch.
- Compare native phase timestamps; folder changes alone cannot prove overlap.
- The owned emulator had system-level ANRs before app interaction. Preserve its
  disk data. Configure Java through `android-env.js` for APK signature checks.

## 2026-10-03 — Cover recording lifecycle and fit chart dates

**Agent:** GPT-6 via Codex
**Commits:** implementation in this commit; artifact/native gates pending.

**Changed**
- Reuse the file-job exclusion from before microphone permission through recording,
  stop and acknowledged persistence. Keep it on failure; release after settlement,
  including delayed unmount. Do not start a removed recorder or navigate it.
- Inward chart date anchors and bounded sampling keep dense trailing labels apart,
  preserving all clinical points. Version 0.11.16 / code 32; no schema/dependency.

**Verified**
- Baseline full gate: 96 suites / 1204 app tests + 3 workflows. Corrected recorder
  witnesses 10 failed / 11 passed; chart witnesses 7 failed on the old code.
- Full current-source `npm run check`: 98 suites / 1229 app tests + 3 workflows.
  Recorder handlers include stale/unmounted start/retry and failed in-flight
  acknowledgement cleanup. See validation-0.11.16.md for exact scope.

**Not verified**
- Current native artifacts, exact-source CI, native concurrent maintenance,
  phone audio/permission lifecycle, pre-ack process-death or power/low-space.

**Open threads**
- Finish signed artifacts, exact-source CI and isolated native date/voice/backup checks.
- Then persistent stopped-voice UUID operations, dataset/ordinary-write/old-editor
  restore exclusion, raw manual forms and original-before-crop; wider gates stay open.

**Gotchas**
- A failing reservation assertion must release a successfully acquired lock; pending
  test promises must settle during cleanup. Otherwise a witness poisons later tests.
- Use main-branch/head-specific hosted CI; other branches also have successful runs.

## 2026-10-02 — Verify vitals on Android and pin remaining chart/voice gaps

**Agent:** GPT-6 via Codex
**Commits:** application `07348b5`; evidence in this commit.

**Changed**
- Pin 0.11.15 source/CI, owner and emulator APKs, actual upgrade/hash equality,
  native cases and independently decoded archive in `validation-0.11.15.md`.
  No application change in this evidence commit.

**Verified**
- Full local/pre-push gate: 96 suites / 1204 app tests + 3 workflows; exact-source
  CI [36984708901](https://github.com/CodeinScrubs/medos/actions/runs/36984708901)
  succeeded. In-band open-handle diagnostic passed without a report; it did not
  explain the pre-push worker teardown warning.
- Signed arm64/x86_64 artifacts and isolated offline upgrade without data reset.
  Native partial BP/create/cold reopen/edit, invalid BP/time refusal, chart series,
  confirmed soft delete; smaller media caption/recorder placement and playback;
  acknowledged recording Back/cold recovery; bounded large-font/dark controls.
- SAF full backup authenticates; SQLite integrity/FKs and observation metadata
  pass. Thirty-six unchanged tables, seven old attachment rows/media files exact;
  eight referenced audio files fully decode.

**Not verified**
- Raw vitals draft recovery, native conflict/failure injection, physical phone,
  power/low-space, full restore concurrency or complete clinical workflows.
- Chart endpoint date is clipped. An early pre-ack force-stop left a new empty
  unreferenced audio file and no added attachment; interruption stage unknown.
  Archive authenticity is not evidence of recovering that recording.

**Open threads**
- Cover active recording/start/stop/pending acknowledgement versus backup/restore;
  current file-job lease only begins in the stopped-recording callback.
- Correct chart endpoint anchors and dense final date-label spacing. Then durable
  stopped-voice operations, dataset/ordinary-write/editor restore exclusion, raw
  manual forms and original-before-crop; keep the ledger gates open.

**Gotchas**
- Baseline published 0.11.14 has seven voices, not the six from before publication.
  Wait for observed acknowledgement before a post-ack force-stop test. Native
  labels/inputs flatten: use fresh XML bounds and a unique lower overlapping field,
  not assumed parent wrappers or screenshot coordinates. An incomplete fixture
  assertion is not a product failure.

## 2026-10-02 — Correct vitals atomically and shorten media capture layout

**Agent:** GPT-6 via Codex
**Commits:** implementation in this commit; native/artifact gates pending.

**Changed**
- 0.11.15 / code 31: vitals check live patient/encounter ownership and merged
  validity in synchronous transactions. Editor sends local-field patches,
  refuses changed field/BP-pair/time/encounter context, reads latest input and
  prevents duplicate submission. Read retry retains loaded text.
- Empty photo area is one caption; existing voice recorder precedes voice rows.
  No schema/dependency/permission/route/clinical rule or backup-format change.

**Verified**
- Reproduced defects before fixing; permanent real-SQLite/query and actual
  form-handler tests cover the boundaries. Full `npm run check`: 96 suites /
  1204 app tests + 3 workflows. Migration generation: 41 tables, no change.

**Not verified**
- This source's APK/CI/native gates are pending; the installed emulator is 0.11.14.
  Raw vitals drafts still do not recover after process death or leaving the tab.
  No phone, power/low-space, clinical or complete workflow acceptance.

**Open threads**
- Freeze app source, build/inspect both ABIs and upgrade the owned emulator;
  verify native vitals, smaller media layout and archived observation metadata.
- Then persistent stopped-voice operations, restore exclusion/dataset identity,
  raw manual forms and original-before-crop. Ledger gates remain authoritative.

**Gotchas**
- Form tests use a native Pressable proxy to expose callbacks, not a native tap.
  Early fixture failures were corrected before collecting product witnesses.
  Do not call a query/conflict test native evidence or autosave completion.

## 2026-10-02 — Pin native voice recovery, restore and publication evidence

**Agent:** GPT-6 via Codex
**Commits:** evidence in this commit; application source `1a7d6d9`.

**Changed**
- `validation-0.11.14.md` pins exact-source CI, both signed artifacts, installed
  hash equality and bounded native/independent archive evidence. Ledger updated.
  No application, dependency, schema, permission or format change.

**Verified**
- Full `npm run check`: 95 suites / 1178 app tests + 3 workflows, all gates green.
  Source CI [36935106084](https://github.com/CodeinScrubs/medos/actions/runs/36935106084)
  succeeds with exact head `1a7d6d9`. Signed arm64/x86_64 native/ABI/signature gates.
- Isolated offline emulator: permission denial/retry; recording Back/manual stop/
  tab exit; playing state; acknowledged cold new/existing note and capture recovery.
- Actual old/current SAF restores, cold draft recovery and fresh backup: all 38
  application tables and seven media entries match the current archive. Independent
  crypto/SQLite/FFmpeg checks pass. Restored publication creates one note/version/
  voice, retires/links its draft and preserves the original recorded time.

**Not verified**
- No physical-phone, speech quality, critical-swap/commit interruption, power-loss,
  full-disk or complete old-editor/ordinary-write-versus-restore acceptance.
- In-process staging is not a persistent stopped-voice journal. The emulator's
  disappearance had unknown timing; its final older dataset was checked separately.

**Open threads**
- Reproduce/harden remaining clinical child mutations, starting with vitals:
  live parent/encounter ownership and merged validation must share the write transaction.
- Continue durable voice recovery, original-before-crop photos, restore generation/
  ordinary writes and other raw manual forms. Compact the verified media empty
  illustration above existing voices. Product and clinical tools are not complete.

**Gotchas**
- Active timers/progress can defeat idle UI dumps. The private native helper still
  requires freshly written nonempty XML; runner exit text alone is insufficient.
- Old restores intentionally retain unreferenced newer media. Do not silently
  delete originals to force equal archive size. Private QA reports stay ignored.

## 2026-10-02 — Acknowledge stopped voice only after retryable persistence

**Agent:** GPT-6 via Codex
**Commits:** implementation in this commit; baseline `a1f1dde`.

**Changed**
- Version 0.11.14 / code 30. Recorder awaits metadata/draft persistence, retains
  failed work, serializes recording actions and joins the screen's single save
  group. Text, Back/tab changes and explicit publication flush together.
- Staging copies rather than consumes the source, checks positive byte lengths
  and shares one file on SQL retry. Attachment transactions validate live targets
  and canonical patient ownership; matching live voice replay is idempotent.
- Note drafts reject retired/mismatched/deleted targets instead of acknowledging
  no-op writes. Optional JSON time preserves actual recording time. Capture voice
  and kind commit together; patient reassignment also updates its media owner.
- One existing encounter component test pins system time to its mocked screen
  time: the previous moving default eventually made admission appear in the future.
  No SQL migration, dependency, permission, route, menu or crypto-format change.

**Verified**
- `npm run check`: 95 suites / 1178 app tests + 3 workflows; typecheck, lint and
  formatting pass. Migration regeneration: 41 tables, no schema change.
- Migrated SQLite, actual editor/recorder handlers and native-contract stand-ins
  cover SQL/copy/target failures, same-file retry, delayed acknowledgement, grouped
  exit, malformed recording time, retired drafts, ownership, rollback and replay.

**Not verified**
- This source's hosted CI, signed APKs and native recording/recovery are pending.
  No physical-phone test. Byte length is not a content hash or power-loss proof.
- Pending recorder/staging state is process-local, not a durable media journal.
  Pre-ack process death, full disk, interruptions and restore races remain open.

**Open threads**
- Freeze/build this source, inspect signature/ABI/native libraries and installed
  APK hash. On the owned emulator exercise actual recording, Back/tab flush,
  new/existing note and quick capture, playback, cold recovery and fresh backup.
- Continue persistent stopped-voice recovery, source-before-crop photos and
  D10/C05 ordinary writes/old editors versus dataset restore. Continue remaining
  raw manual forms and the workflow ledger. Product and clinical tools are not done.

**Gotchas**
- Recorder callbacks must not flush their own whole group: that waits on themselves.
  Do not add competing removal guards. Post-ack navigation is separate from saving.
- Use the isolated AVD/serial; preserve app data and generated-output junctions.
  Freeze source during native builds and record the actual artifact's source SHA.

## 2026-10-01 — Pin 0.11.13 native recovery and restore evidence

**Agent:** GPT-6 via Codex
**Commits:** evidence in this commit; application source `947d0b4`.

**Changed**
- `validation-0.11.13.md` pins both signed APKs, installed-hash equality,
  exact-source CI and bounded native evidence. The execution ledger names the
  next two reproduced media defects. No application/dependency/schema change.

**Verified**
- Source check: 90 suites / 1098 app tests + 3 workflows. Source CI
  [36889531190](https://github.com/CodeinScrubs/medos/actions/runs/36889531190)
  succeeds with head SHA `947d0b4`.
- Signed arm64 owner and separate x86_64 packages, native-library/ABI/signature
  checks; installed upgrade over 0.11.12 hashes exactly to the pinned emulator APK.
- Offline isolated emulator: acknowledged raw new/edit/discharge fields survive
  force-stop; invalid admission/discharge refused; valid publication/edit/close
  updates one encounter. Font 1.3/dark/three-button discharge tap and visual check.
- Actual SAF old/current restores, cold raw-draft reopening, independent crypto/
  SQLite checks and a fresh backup: all 38 non-audit/backup/settings application
  tables and original WAV match in one small synthetic dataset.

**Not verified**
- No physical-phone/IME/gesture/alarm/CDS, critical swap/power-loss/full-disk or
  ordinary editor/media-versus-restore acceptance. The product is not complete.

**Open threads**
- Reproduced in a private real-SQLite/file-contract probe: voice insert failure
  moves away the retry source; attachment publication accepts a deleted patient.
  Add permanent regressions and fix both. Coordinate recorder acknowledgement
  and pending media through the screen's existing save group, not a competing
  navigation guard. Durable post-stop/copy recovery is a separate required gate.
- Native picker crops before returning its asset; preserving that returned file
  does not preserve the uncropped source. W08 needs source-before-edit handling.
- Continue D05/D08 manual forms, D10/C05 ordinary-write restore exclusion, then
  the everyday flow ledger and separately sourced/reviewed clinical tools/AI.

**Gotchas**
- Fresh cold XML may precede query completion. Swiping over a multiline input
  scrolls that input: use observed form-scroll gutter bounds. Record automation
  failures separately from app failures. Use this session's owned emulator only.

## 2026-10-01 — Recover unfinished admission, edit and discharge forms

**Agent:** GPT-6 via Codex
**Commits:** implementation in this commit; baseline `c5627ce`.

**Changed**
- Version 0.11.13 / code 29. Additive migration 0019 adds raw encounter-form
  drafts. Shared feature-local gate/writer keeps exact fields and partial dates
  across new/edit/discharge, without clinical changes from autosave.
- Explicit valid publication and draft retirement share one transaction using
  existing clinical helpers. Scope/revision/clinical basis are checked; replay
  requires identical input and cannot duplicate a discharge audit or destination.
- Existing forms show save/read failures, retain input, guard leaving, and offer
  confirmed comparison/load/soft discard. Normal use has one status line, no new
  route/menu/dependency/permission. Navigation failure after discard is distinct
  from SQL failure. Backup/passphrase formats and existing migrations unchanged.
- `validation-0.11.12.md` records the preceding exact-source CI, signed packages
  and native SAF restore/cold reopen/independent round trip.

**Verified**
- `npm run check`: 90 suites / 1098 app tests + 3 workflows; typecheck, lint and
  formatting pass. Migration regeneration: 41 tables, no additional schema diff.
- Migrated-SQLite/component handlers cover all three modes, raw invalid dates,
  failed save/retry/exit, rapid input, stale targets/writers, confirmed load/discard,
  deleted parents/destinations, rollback/idempotency and table-absent old backups.
- New witnesses reproduced duplicate discharge audits, false replay success for
  different input, mismatched draft scope and false discard-failure feedback;
  corrections pass. The old primary-read witnesses still test retained input.
- Preceding 0.11.12 installed APK hash/CI match `c5627ce`; full native restore
  and fresh backup preserve all 37 non-audit/backup/settings application tables
  and original WAV in one small synthetic dataset, including raw follow-ups.

**Not verified**
- This commit's signed owner/emulator APKs, native raw-form recovery and exact-head
  CI are pending. The preceding APK cannot validate this new source.
- No physical-phone/IME/gesture/alarm/CDS acceptance, critical swap/power loss,
  full-disk/provider loss or ordinary editor/media-versus-restore acceptance.
  Draft revision is not permanent clinical-field history; the product is not done.

**Open threads** (what the next session should pick up)
- Freeze/build this source, check signature/actual ABI/libs and installed APK hash,
  then verify acknowledged raw new/edit/discharge recovery, invalid/valid explicit
  publication, close/discard and new/old archive compatibility on the owned AVD.
- Continue D05/D08 remaining manual forms, D10/C05 ordinary writes/old editors/
  photo/voice versus restore and W06-W09. Clinical library/AI stay separately gated.

**Gotchas**
- Source must remain frozen during both native builds. Prebuild regenerated the
  Android folder and removed app build/CMake junctions even without `--clean`.
  Inspect host free space and generated-output junctions before compiling.
- Folder picker Back first navigates upward; only leaving its root cancels.
  KDF can prevent an idle UI dump; use settled outcome, not that transition.

---

## 2026-10-01 — Refuse incomplete backup entries and stale encounter writes

**Agent:** GPT-6 via Codex
**Commits:** implementation in this commit; baseline `a38eb74`.

**Changed**
- Version 0.11.12 / code 28. Whole call import/retry/cancel jobs and backup/
  restore/recovery now exclude each other before yielding; independent imports
  remain concurrent. Busy auto backup skips without a false failed run.
- Backup streams the captured exact entry size and refuses growth/shrinkage,
  premature EOF or unknown size. Short bounded reads remain valid.
- Encounter writes validate live parents/current state and record counts inside
  their transaction. Stale discharge refuses; status repair cannot overwrite a
  later clinical change. Imported duplicates stay intact and use consistent order.
- Encounter/discharge handlers guard repeated submits; failed count reads show
  an error and retain input. Backup picker/setting failures now surface while
  real Android cancellation stays quiet. Existing backup hints/buttons shortened;
  README no longer requires the optional app lock. No added screen/menu.
- Architecture removes unmeasured framework/search guarantees and records these
  scoped contracts. No schema, dependency, permission or crypto-format change.

**Verified**
- Failing witnesses reproduced changed-file successful/unrestorable backups,
  deleted-parent/stale-episode/status-repair races, duplicate admission submits,
  count-read failure and swallowed folder errors; corrected tests pass.
- `npm run check`: 88 suites / 1066 app tests + 3 workflows; typecheck,
  lint and formatting pass without warnings.
- Real migrated SQLite covers rollback/retry, duplicate imports, deleted parents,
  status/search agreement and no false success. Native files/navigation are
  stand-ins in these tests. Migration regeneration: 40 tables, no schema diff.
- Previous signed 0.11.11 native evidence is separately in validation-0.11.11.md.

**Not verified**
- This source commit's signed APKs, native acceptance and exact-head CI remain
  pending. Do not attribute these fixes to the 0.11.11 APK.
- The file lease does not serialize ordinary writes, native photo/voice workflows,
  old loaded editors, other processes or power loss. No physical-phone/alarm/CDS
  acceptance and no claim that the full product is finished.

**Open threads** (what the next session should pick up)
- Build/pin this exact source for owner ARM and separate x86_64 QA, verify actual
  libraries/signature and upgrade without clearing data; run SAF full backup and
  restore, call-file retry and encounter/UI checks. Verify exact-head hosted CI.
- Continue D05/D08 other manual forms (encounter/discharge raw drafts first), C05
  ordinary writes/media/editors versus restore, W06-W09 and clinical/AI gates.

**Gotchas**
- Acquisition must happen before the first await and release in finally. Do not
  nest exclusive maintenance for restore's internal recovery. Generic recording
  is deliberately not leased until failed-save URI recovery is designed.
- A size check alone does not check archive framing; stream exactly the promised
  bytes, check EOF/size again and always close native handles.
- C-drive space is limited; prior generated build/CMake outputs use local F-drive
  junctions. Private signing material and AVD/user data must remain untouched.

---

## 2026-10-01 — Accept bounded native follow-up recovery and backup compatibility

**Agent:** GPT-6 via Codex
**Commits:** application `a30ca5b`; evidence in this commit.

**Changed**
- `validation-0.11.11.md` binds signed owner/emulator artifacts and the installed
  emulator APK to their hashes, with exact native steps and evidence limits.
- No application edits are included in this evidence commit. Later source fixes
  remain owned WIP in the working copy and are not in the 0.11.11 artifacts.

**Verified**
- Application source: 87 suites / 1029 tests + 3 workflows and exact-source CI.
- Offline isolated AVD upgrade retained prior patient/drafts/original audio.
  Acknowledged raw follow-up text/date/clock recovered after force-stop; invalid
  publication refused. Valid publication made one record despite reminder denial.
  Close/reopen and cancelled/confirmed soft discard passed.
- Real SAF full backup, older table-absent restore, current restore and cold
  reopen passed. Independent Node decryption and SQLite integrity/FK checks
  verified exact original WAV, nine full clinical/draft tables and all follow-up
  fields; no reminder bookkeeping differences. Future work used Upcoming mode.

**Not verified**
- No physical phone, swipe/software-IME, delivered alarms, critical swap/commit
  or power-loss interruption, full disk/provider loss, ordinary concurrent
  editors/media or complete-product/clinical acceptance.

**Open threads** (what the next session should pick up)
- Release the owned post-build WIP: exact backup entry lengths, call-file versus
  maintenance exclusion, encounter/status transaction guards and picker errors.
  Current WIP check passed 88 suites / 1062 tests + 3 workflows; still needs its
  own version/commit/CI and signed artifacts. Do not discard it as foreign work.
- Continue D05/D08 manual forms and C05 ordinary writes/media versus restore;
  other delivery gates in IMPLEMENTATION.md remain open. The app is not complete.

**Gotchas**
- The host filled C during the first clean emulator build. Generated app build/
  CMake outputs now use local F-drive junctions; no app/AVD data was deleted.
  Prebuild clean may remove the junctions. Verify actual ABI/libs after a switch.
- XML EditText can display a placeholder when empty. Confirm focus and settle
  clearing before typing; exclude early unfocused inputs and transient dumps.

---

## 2026-10-01 — Preserve raw follow-up forms until explicit atomic publication

**Agent:** GPT-6 via Codex
**Commits:** implementation in this commit; baseline `8db45a6`.

**Changed**
- Migration 0018 adds one recoverable raw follow-up draft per patient, with a
  versioned codec, CAS revision, captured encounter and idempotent publication link.
- Existing follow-up form reads before editing, retains input on refresh/write
  failure, flushes on background/exit and confirms discard or loading another draft.
  Publication alone creates work; record + retirement commit together, then Android
  reminder repair runs. Normal editing has one status line; no new route/menu.
- QuickDateField optionally accepts controlled raw day/clock input, preserving
  incomplete text and existing consumers. Presets do not repair a bad clock.
- Local migration-count failures/missing/zero now refuse backup/restore instead
  of silently declaring schema zero. Historic manifests and key schemes unchanged.
- Version 0.11.11 / code 27; architecture and execution ledger document the contract.

**Verified**
- Old form reopening lost reason in a failing component witness; old migration
  reads produced three falsely successful backups with schema zero. Both corrected.
- `npm run check`: 87 suites / 1029 app tests + 3 workflows; type/lint/format green.
- Real migrated SQLite covers invalid raw input, publication/retirement rollback,
  repeated tokens, deleted/foreign parents, captured encounter, stale comparisons,
  soft discard/audit and current/older table-absent backup compatibility.
- Component handlers cover recovery, blocked exit/retry, background flush,
  repeated submit, conflict comparison/recheck, confirmed load/discard, initial/
  refresh read failure and changing patient scope. No UI snapshots.
- Migration regeneration produced no diff: 40 tables / 19 migrations. No new
  dependency, permission, clinical tool, archive format or passphrase scheme.

**Not verified**
- Signed artifacts, exact-head CI and native follow-up recovery/publication are
  pending at this source commit. Previous 0.11.10 native evidence remains separate.
- No physical phone/power loss, alarms/reboot/battery or all-form acceptance.
  Revisions are concurrency tokens, not permanent field history.

**Open threads** (what the next session should pick up)
- Build/verify this exact source, upgrade the isolated AVD and test raw follow-up
  recovery, publication/exit and older/current backup round trip. Keep originals.
- Continue D05/D08 other manual forms; keep C05 restore versus ordinary writes/
  native imports and W03/C01/clinical/AI gates open. The app is not complete.

**Gotchas**
- A draft's default due date and encounter belong to its original editor. Never
  regenerate defaults or bind it to the current admission when recovering it.
- Controlled QuickDateField's parsed Date is presentation only; SQL publication
  validates the exact persisted raw text with explicit now.
- The metadata fix is after `194f401`; do not attribute it to the 0.11.10 APK.

---

## 2026-10-01 — Accept the bounded native 0.11.10 backup round trip

**Agent:** GPT-6 via Codex
**Commits:** application `194f401`; evidence in this commit.

**Changed**
- Recorded exact signed artifacts, native protocol, independent archive/SQLite
  comparison and limits in validation-0.11.10.md; updated D10 without closing it.
- No application edits after the two builds; no dependency or schema change.

**Verified**
- Application check: 85 suites / 998 app tests + 3 workflows; exact-source CI green.
- Signed arm64 owner and separate x86_64 packages passed native-entry/ABI/version/
  signature checks. Installed emulator APK hash matched.
- Isolated offline API 36.1: real SAF full backup, retained grant/key on upgrade/
  restore, wrong-key and corrupt-file refusal, older full-backup restore, exact
  eight-table/raw-draft/original-WAV round trip, cold reopen and early process-stop
  followed by a successful current-backup restore. Independent Node AES-GCM/scrypt
  decoding and SQLite integrity/FK checks passed.

**Not verified**
- No physical phone, critical-swap/commit or power-loss interruption, full disk,
  revoked grants, second-device restore, actual recording/alarms or all-form UI.
- Backup exclusion still does not serialize ordinary clinical writes/audio imports.
  D05/D08 manual forms, C05 and broader clinical/AI acceptance remain open.

**Open threads** (what the next session should pick up)
- Continue manual raw-form recovery, including follow-up/admission forms; preserve
  explicit publication, stale-edit checks and existing compact screens.
- Verify a suspected silent migration-count read fallback before changing it.
  See IMPLEMENTATION.md; do not call the whole app complete.

**Gotchas**
- The image forces a 6 GiB data partition despite a 2 GiB config. A new F-drive
  isolated AVD solved host-space limits without deleting another AVD/data.
- The process-stop screenshot did not expose the active restore phase. It proves
  an early interruption only. A wrong `patients/<id>` deep link was excluded;
  the actual route is `patient/<id>`.
- One loaded pre-push test run timed out; unchanged source subsequently passed the
  complete check. Do not raise timeouts or claim that the cause was proven.

---

## 2026-10-01 — Preserve safety copies and serialize backup recovery before yielding

**Agent:** GPT-6 via Codex
**Commits:** implementation in this commit; previous accepted source `ccb87e4`.

**Changed**
- Safety snapshots create and verify a nonempty UUID-named copy before retention;
  disk/write failure keeps earlier copies, and cleanup failure keeps extra files.
- Backup/restore/recovery reserve exclusion before the first await. Source-close
  failures release it; post-commit close/progress failures are honest warnings.
- Corrupt/unsafe recovery markers retain displaced files and refuse destructive
  work. Both manual/automatic backup refuse unresolved media. Failed rollback
  updates the existing recovery notice immediately. Backup errors redact SQL params.
- SQL import requires schema-0000 core tables/columns before replacement, preserving
  empty valid and older valid backups. Version 0.11.10 / code 26; no dependency,
  permission, migration, archive or passphrase-scheme change.

**Verified**
- Regression witnesses failed on the preceding behavior. Final local check:
  85 suites / 998 app tests + 3 workflows; type/lint/format green.
- Engine tests combine real AES-GCM archive authentication and migrated SQLite
  replacement/rollback with native file stand-ins. Race, failed recovery/copy,
  corrupt marker, post-commit and retry cases pass; KDF is deterministic in these
  orchestration tests and independently covered by existing crypto vectors.
- Migration regeneration produced no changes. Public output uses synthetic data only.

**Not verified**
- Signed rebuilds, native SAF/full archive and interrupted restore acceptance are
  pending at this implementation commit. No physical phone or power-loss evidence.
- This exclusion does not serialize ordinary clinical writes/native audio copies.
  Other manual forms, recorder/grants and clinical/AI acceptance remain open.

**Open threads** (what the next session should pick up)
- Finish exact-source signed artifacts/native D10 evidence, then D05/D08 raw/manual
  form recovery. Preserve C05 concurrent restore/import and recorder/grant gates.
- W03 phone/software-IME, other editors and alarms; C01 visible/structured clinical
  context precedes per-tool clinical review and AI expansion. Do not call the app done.

**Gotchas**
- Settings fallback is suitable for preferences, not a destructive recovery marker.
  Snapshot verification is nonempty-file evidence, not power-loss durability.
- A fresh AVD initially lacked host space for a 6 GiB partition; it was changed to
  2 GiB without deleting any other AVD/data. No native acceptance is claimed yet.

---

## 2026-10-01 — Accept the bounded 0.11.9 keyboard fixes on an isolated emulator

**Agent:** GPT-6 via Codex
**Commits:** application `ccb87e4`; evidence and test-locator refinement in this commit.

**Changed**
- Recorded source, signed APK hashes, native protocol, rejected observations and
  limits in validation-0.11.9.md; updated the execution ledger.
- Removed styling from the backdrop test locator so a visual redesign does not
  invalidate its behavior check. No application edits after the release builds.

**Verified**
- Final `npm run check`: 83 suites / 973 app tests + 3 workflows; type/lint/format
  green. Signed arm64 owner and separate x86_64 artifacts passed native-entry,
  ABI/version and signature checks; the installed emulator APK hash matched.
- Isolated offline API 36.1: first Back with IME shown retains ordinary/secret
  text and hides the keyboard; second Back retains discard protection. Continue,
  Discard, backdrop, explicit Cancel, empty/unchanged values and secret reopen
  clearing passed. Saved synthetic patient/diagnosis survived the upgrade.
- Backup first-field hardware Enter moves focus to confirmation with text retained;
  confirmation Enter hides IME without setting a key. Large-text/dark prompt
  first-Back/Cancel checked separately. See the report for the precise boundaries.

**Not verified**
- No physical phone or software-IME Next tap/continuous keyboard visibility.
  Hardware Enter hid the IME after the focus handoff; do not call it a software
  keyboard acceptance test. No gesture-back, full archive/restore, recorder/
  grants/interruption, clinical or app-wide performance/accessibility acceptance.

**Open threads** (what the next session should pick up)
- D05/D08 other manual forms/raw invalid dates and D10 native restore remain first.
- W03 phone/software-IME and other editor exit/alarm gates remain; these shared
  prompt fixes do not close all keyboard work. Keep C05 recorder/recovery and
  C01 visible clinical-context gates open before clinical/AI expansion.

**Gotchas**
- IME visibility, route and fresh bounds are preconditions, not assumptions.
  A font/theme recreation dropped an immediate deep link; cold relaunch fixed
  the test setup. Clipped/inverted bounds and hidden-IME observations were rejected.
- The dedicated AVD is synthetic-only. Do not clear an existing phone key to
  reach first-time setup; the arm64 owner APK and x86_64 test APK stay separate.

---

## 2026-10-01 — Keep prompt text on first Back and connect backup passphrase fields

**Agent:** GPT-6 via Codex
**Commits:** implementation in this commit; preceding review `784817a`.

**Changed**
- PromptModal consumes Back while its IME is visible, hides the keyboard and
  keeps the dialog/text. With the IME hidden, the existing discard choice remains.
  Backdrop discard protection and explicit Cancel keep their existing behavior.
- Backup setup uses Next to focus the confirmation input and Done to end editing;
  neither keyboard action sets/replaces a key. Version 0.11.9 / code 25.
- Reused the installed keyboard controller's modal-window visibility tracking;
  no dependency, permission, route, schema or cryptographic scheme changed.

**Verified**
- Four first-Back component witnesses failed before the fix. All seven prompt
  tests now pass, including ordinary/secret text, untouched values, discard,
  backdrop, explicit Cancel and reopen/submission behavior.
- `npm run check`: 83 suites / 973 app tests + 3 workflows; type/lint/format green.
  Existing follow-up save/retry tests remain green with native IME stood in.

**Not verified**
- Native acceptance/builds are pending in this implementation commit. Mocked
  visibility does not prove Android event ordering or focus movement.
- No physical phone, full archive/restore or app-wide acceptance.

**Open threads** (what the next session should pick up)
- W03: finish exact-artifact native first-Back and passphrase focus acceptance.
- Preserve D05/D08 other form/date recovery, D10 native restore, C05 recorder/
  grants/interruption/restore and C01 clinical-context gates.

**Gotchas**
- Use an isolated fresh AVD for first-time passphrase setup; do not clear an
  existing environment's key/data just to reach this form. IME visibility and
  screenshots must agree with fresh UI bounds before taps or scrolls.

---

## 2026-10-01 — Verify external emulator claims without speculative fixes

**Agent:** GPT-6 via Codex
**Commits:** this review record; audited checkout `bb0100a`, application `e82a622`.

**Changed**
- Recorded claim-by-claim dispositions and a narrow builder follow-up in
  external-review-2026-10-01.md. Documentation only; no app/build/schema edits.
- Rejected invented Argon2id/POD/SBAR/SLA descriptions and blanket padding,
  speculative consult delay and an unused errors-route alias as fix requests.

**Verified**
- Fresh `npm run check`: 82 suites / 966 app tests + 3 workflows; type/lint/format
  green. Remote main matched bb0100a and its hosted CI passed.
- Pulled emulator-5556's installed APK; SHA-256 matches the final e82a622
  x86_64 artifact in validation-0.11.8.md. Synthetic Android 16/API 36.1 checks:
  patient/credential bottom actions stay above three-button navigation after
  normal scrolling; backup setup lacks Next focus handoff; one Back with IME
  visible opens PromptModal's dirty-text discard dialog. Continue retains text.

**Not verified**
- No phone, full encrypted archive/restore, complete media recovery, consult
  transition race, all-module acceptance or clinical/performance validation.
  Native proposed keyboard fixes were not implemented or tested.

**Open threads** (what the next session should pick up)
- W03: fix the confirmed shared PromptModal first-Back/IME behavior with native
  acceptance; add the small first-to-second backup passphrase focus handoff.
- Keep D05/D08 remaining manual forms/raw invalid dates and D10 native restore
  open. Preserve C05 recorder/grant/interruption/restore gates and C01 visible
  patient context before clinical/AI gates. Do not treat the external report
  as acceptance for these threads or as authorization for extra features.

**Gotchas**
- UI Automator can report scroll children behind an IME or clipped/inverted
  bounds; screenshots and IME state must agree before a touch. An initial
  obscured scroll was excluded and its synthetic draft removed. The boot-time
  System UI not-responding dialog is not a MedOS crash witness.
- Reported 81/958 counts are historical; final source is 82/966. Same version
  and versionCode do not identify an APK; use its hash. Passphrase verification
  compares a phone key and does not test archive recovery.

---

## 2026-10-01 — Accept the final 0.11.8 audio-import release on an isolated emulator

**Agent:** GPT-6 via Codex
**Commits:** evidence in this commit; final application source `e82a622`,
native-entry/name fix `2710648`, queued-share fix `09d2762`, foundation `77a7501`.

**Changed**
- Recorded final source/artifact hashes, native failures and bounded acceptance
  in validation-0.11.8.md; updated the execution ledger. This checkout changes
  documentation only. The final application source stayed frozen during builds.

**Verified**
- `npm run check`: 82 suites / 966 app tests + 3 workflows; type/lint/format green.
  Final application-source CI passed. Migration regeneration was unchanged.
- Final signed arm64 owner APK and separate x86_64 APK passed native-entry and
  signature checks; the signing certificate matches the preceding release.
- Isolated offline Android 16 AVD: staged 0.11.7 -> 09d2762 -> e82a622 upgrade;
  original WAV filename/duration, post-force-stop note/attachment and failed-job
  recovery, same-operation retry, confirmed cancellation, visible modal failure
  and dark/font-1.6 recovery actions. Replaying a successful UUID after force-stop
  reopened an edited note; the complete list remained three notes. The source
  WAV stayed byte-identical. Final cold-launch/replay error/crash logs were empty.

**Not verified**
- No physical phone, actual recorder SEND/expired grant/recreation, large file,
  native copy/cleanup interruption, low-space/power-loss or encrypted/concurrent
  restore-import acceptance. This does not complete the other manual forms,
  app-wide accessibility, clinical tools or AI. Detailed limits are in validation.

**Open threads** (what the next session should pick up)
- D08/D05: remaining auxiliary reads and recoverable manual forms, including
  raw invalid dates; D10: native backup/restore and interrupted recovery.
- C05: real recorder/grants and interruption/restore acceptance; keep filename
  hints distinct from content identity. C01: visible patient context in clinical
  editors (the note header is still generic), then per-tool clinical/AI gates.

**Gotchas**
- A native alert can sit behind a reopened Modal; the inline failure notice
  supplies visible feedback. Existing document-id titles are not rewritten.
- Use a separate AVD/serial. Shared-AVD evidence was excluded; x86 APKs stay
  private. Gradle success alone is insufficient; use the native-entry gate.

## 2026-10-01 — Keep failed-import feedback visible inside the patient picker

**Agent:** GPT-6 via Codex
**Commits:** this correction; native-entry/display-name correction `2710648`.

**Changed**
- A reopened patient picker now shows one short failed-write notice for its
  exact source. Retry clears it; success/close/new incoming shares cannot
  inherit it. Generic PickerModal gets an optional notice slot; other pickers
  keep their existing behavior. Error logging/dialogs remain. No new route,
  schema, dependency or clinical behavior.

**Verified**
- Native 09d2762: missing-source card retry showed a dialog, while selection
  returned to its modal with no visible error. The same handlers/picker existed
  on 2710648; two component witnesses failed there before this correction.
- `npm run check`: 82 suites / 966 app tests + 3 workflows; type/lint/format green.
- 2710648 source/pre-push/CI passed and its arm64 build passed native-entry
  inspection. That same-version artifact is superseded by this UI correction.

**Not verified**
- Final correction push/CI, rebuilt signed artifacts and corrected native
  notice/display-name/retry acceptance are pending at this source commit.
- No physical phone, real Cube/grant/recreation, power/low-space or interrupted
  encrypted restore/concurrent restore-import acceptance.

**Open threads** (what the next session should pick up)
- Build and accept this frozen source; finish validation-0.11.8.md, then D08
  other forms/auxiliary reads, D05/D10 native restore and remaining C05/clinical/AI gates.

**Gotchas**
- Alert spies do not prove visible feedback across a native Modal transition.
  Use the isolated MedOS_Calls_0_11_8 AVD/serial; shared-AVD UI evidence is excluded.

## 2026-10-01 — Fix native-delivery gaps exposed by audio-import testing

**Agent:** GPT-6 via Codex
**Commits:** this correction; application base `09d2762`, import foundation `77a7501`.

**Changed**
- One real Downloads pick named the note after a document id (`msf:17`).
  Use the installed DocumentPicker's display name, with automatic cache copy
  disabled. Its fallback clock is not call-time evidence. Existing titles stay
  unchanged; no dependency, permission, schema, route or version change.
- APK entry inspection rejects missing essential native libraries and mixed/
  wrong ABIs before copying the owner artifact to dist. AGENTS documents the
  explicit emulator check and bounded generated-app clean repair.

**Verified**
- Provider-name witness failed on 09d2762; name/time/cancel regressions pass.
- `npm run check`: 82 suites / 965 app tests + 3 workflows; typecheck,
  lint and formatting green without warnings.
- The gate rejected the actual incomplete x86 package. Generated-app clean
  produced a signed valid x86 package from 09d2762; native startup succeeded.
- Isolated AVD: 0.11.7-to-09d2762 upgrade retained a synthetic patient; a WAV
  imported with a readable 2-second duration; a selected missing-source operation
  remained visible after force-stop. Earlier shared-AVD UI evidence is excluded.

**Not verified**
- Final correction CI, rebuilt arm64/x86 artifacts and final native acceptance
  are pending at this source commit. Earlier same-version artifacts are superseded.
- No physical phone, real Cube recording/grant, power/low-space or interrupted
  encrypted restore/concurrent restore-import acceptance.

**Open threads** (what the next session should pick up)
- Finish builds/acceptance of this frozen correction; then D08 other manual
  forms/auxiliary reads, D05/D10 native recovery/restore and remaining C05/
  clinical/AI gates. Full native evidence belongs in validation-0.11.8.md.

**Gotchas**
- Gradle success once delivered an x86 APK without Expo/Reanimated/Worklets.
  Inspect ZIP entries. A changing shared AVD needs a separate AVD/ADB serial.

## 2026-10-01 — Do not consume a queued share when a picked file completes

**Agent:** GPT-6 via Codex
**Commits:** this correction; base implementation `77a7501`.

**Changed**
- A new failing component witness reproduced a picked-file/queued-share race:
  closing the completed picker cleared an unrelated current share's params.
  Picker close now consumes only the exact source being answered and clears
  only that picked file. No new queue, route, dependency or schema change.
- README describes import recovery. Version/code remain 0.11.8/24; the first
  arm64 build from 77a7501 is superseded and retained only in private storage.

**Verified**
- The queued-share witness failed before this fix. Base 77a7501 passed its
  957 app tests + 3 workflows, exact-source CI and arm64 compilation.
- Corrected source: `npm run check` green, 81 suites / 958 app tests +
  3 workflows, typecheck/lint/format without warnings.

**Not verified**
- Final push/CI and native rebuild/acceptance pending at this edit;
  final evidence must name this corrected source, not the preceding APK.
- No physical phone, real Cube recording/grant, power/low-space or interrupted
  encrypted restore acceptance.

**Open threads** (what the next session should pick up)
- Finish final checks/build/acceptance for this correction, then D08 forms/
  auxiliary reads, D05/D10 native restore/interruption and remaining C05/wider
  clinical/AI gates. Do not close those from software or emulator evidence alone.

**Gotchas**
- Completing a picked file and answering an incoming share are separate actions.
  An async closure may contain a different share from the router's current params.
  Rebuild after any source edit; the APK bundle was captured before this fix.

## 2026-10-01 — Resumable audio imports without duplicate retry notes (0.11.8)

**Agent:** GPT-6 via Codex
**Commits:** this implementation commit.

**Changed**
- C05 reserves one UUID/source/patient/owned path in `call_imports` before copy.
  Streamed SHA-256 and byte count protect ready-copy retries; publication links
  note/history/attachment/filename hint/journal atomically. Same-id retries
  return one note; explicit fresh imports remain allowed.
- Pending recovery and confirmed cancellation/cleanup live on the existing
  Calls screen. Failed/interrupted cleanup stays visible. Source grants may
  expire; source files and filed clinical records are never removed by cleanup.
- Native SEND conversion adds a stable request UUID and retains the latest
  intent. Filename badges/counts no longer claim content identity; URI-keyed
  folder rows avoid equal-name playback collisions. Provider size 0 is unknown.
- Version/code 0.11.8/24; additive migration 0017. No dependency, new route,
  permission, calculator or backup-format change. Architecture/ledger updated.

**Verified**
- Two retry-identity witnesses failed on the previous implementation.
- `npm run check`: 81 suites / 957 app tests + 3 workflows, type/lint/format
  green. Migration regeneration reports no further changes.
- Migrated-SQLite failure/rollback, retry, stale/deleted scope, cancellation and
  current/older backup tests; component recovery/navigation tests; bounded file
  reads checked against independent Node SHA-256; config generation/upgrade tests.

**Not verified**
- Signed native build, activity/grant/restart/device acceptance and source CI
  pending at this commit. No physical phone connected. Software stand-ins do
  not prove native file/grant behavior or power/low-space/interrupted restore.

**Open threads** (what the next session should pick up)
- Build/accept this frozen source; then D08 remaining forms/auxiliary reads,
  D05/D10 native interruption/restore and wider W/C/clinical/AI gates.
- C05: real Cube recording/sharing, expired grants, full restore/import races,
  older orphan copies and content deduplication. Invalid/legacy links only have
  a screen-local fallback id; re-picking deliberately creates a new operation.

**Gotchas**
- Hashing is copy integrity, not global deduplication or source equivalence.
  Do not replace the UUID with a filename, delete a verified copy after a DB
  failure, or mark physical cleanup complete before its own DB write succeeds.
- Filesystem and SQLite do not share a transaction. Keep arm64 owner artifacts
  separate from x86_64 acceptance builds; use JDK 21 and freeze build source.

## 2026-09-30 — Signed 0.11.7 and bounded patient-draft acceptance

**Agent:** GPT-6 via Codex
**Commits:** this evidence commit; implementation `adc54e3`, final source `2cb27e4`.

**Changed**
- Recorded [0.11.7 evidence](validation-0.11.7.md) and updated IMPLEMENTATION.
  This entry changes documentation only; no source/dependency/schema changes.

**Verified**
- Final source check/pre-push: 78 suites / 907 app tests + 3 workflows,
  typecheck/lint/format green; exact-source CI passed. Checkout gate rerun.
- Final signed arm64 owner and separate x86_64 emulator APKs built from 2cb27e4;
  signatures match the preceding release. Exact hashes/bytes are in evidence.
- Offline emulator: intermediate-to-final upgrade recovered the raw patient
  draft; completed-save header exit/force-stop retained incomplete date/age.
  Invalid publication was rejected, correction created one patient, edit drafts
  left the chart unchanged until Save, and confirmed discard kept prior facts.
  Dark/font1.6/three-button Save/Close checked; runtime error filters empty.

**Not verified**
- No physical phone, uncommitted process death, native read/write fault,
  power/low-space, interrupted encrypted restore or full accessibility/40-patient
  performance acceptance. The two-step upgrade is documented exactly.
- Revision tokens are not full patient-field history; other manual forms and
  independent shift-editor conflicts remain open.

**Open threads** (what the next session should pick up)
- D08 remaining manual forms/auxiliary reads; C05 persistent audio-import
  identity and orphan recovery; D05/D10 native interruption/restore acceptance.
  Keep wider W/C, original media, rich text and physician/AI gates in the ledger.

**Gotchas**
- Run heavy checks before builds on this host. Final arm64 belongs in dist/;
  x86_64 stays private. Rebuild if application source changes during compilation.
- UI dump bounds can lie behind Gboard: check its presence and dismiss before
  scrolling/tapping lower actions. Verify the resulting text after ADB input;
  this image needs explicit display 0 for key events. System UI had a boot ANR.

## 2026-09-30 — Consistent date clock before 0.11.7 delivery

**Agent:** GPT-6 via Codex
**Commits:** this follow-up; draft implementation `adc54e3`.

**Changed**
- Shared date validation and patient preview/conversion/three-way patch now use
  the caller's same explicit clock for two-digit year expansion. Existing
  four-digit dates and separator grammar are unchanged. No schema/dependency.

**Verified**
- Two regressions first failed with a simulated Jalali 1416 clock: short year 16
  incorrectly used this host's clock and became 1316. Both pass after the fix.
- Full gate: 78 suites / 907 app tests + 3 workflows, typecheck/lint/format.

**Not verified**
- Final native artifacts pending. The preceding adc54e3 owner/emulator builds
  are superseded; do not mistake their hashes for this source's evidence.
- Initial emulator draft recovery/validation passed on adc54e3; final-source
  native acceptance must be rerun. No physical phone or injected native faults.

**Open threads** (what the next session should pick up)
- Build and verify this final source, then record its artifact identities and
  bounded native acceptance. D08 remaining forms, C05 import durability and
  D05/D10 recovery retain their priorities in IMPLEMENTATION.

## 2026-09-30 — Recoverable patient forms and atomic publication (0.11.7)

**Agent:** GPT-6 via Codex
**Commits:** this implementation commit.

**Changed**
- D08 patient slice: separate versioned raw create/edit drafts (migration 0016),
  initial-read gate, retained loaded form on read failure, background/guarded
  flush and short inline state. Invalid age/date input remains recoverable.
- Explicit publication validates persisted input and atomically updates/creates
  the patient and retires its draft with an idempotent retry link. Shared patient
  write helpers keep status, normalization and search inside that transaction.
- Three-way edits preserve unrelated current fields/star/tags. Same-field
  conflicts require a displayed-revision comparison; further changes reject
  replacement. Confirmed discard is soft/audited; double submit/confirmation and
  post-commit navigation retry cannot create duplicate patients.
- Existing Autosave and Zod reused; no dependency, new route or clinical tool.
  Version/code 0.11.7/23. Architecture and D08 ledger describe the contract.

**Verified**
- Baseline: 76 suites / 868 app tests + 3 workflows. Two recovery regressions
  first failed on the old patient screens and pass with the new implementation.
- Software gate: 78 suites / 905 app tests + 3 workflows, typecheck/lint/format.
  Migrated SQLite fault injection checks rollback, stale drafts, chart conflicts,
  deleted targets, idempotent/duplicate publication and private codec errors.
  Real useLive/form/date-field handlers cover recovery, failed reads/writes,
  background/exit flush, locked confirmation, discard and navigation retry.
- Current/older backup table-import tests preserve raw drafts or remove drafts
  from the replaced dataset. Regeneration reports no further schema changes.

**Not verified**
- Native 0.11.7 build and acceptance pending at this source commit. No physical
  phone, uncommitted kill, native fault injection, power/low-space or interrupted
  restore evidence in this entry. Test results do not prove these behaviors.
- Draft revision is a conflict token, not permanent patient-field history.
  Other manual forms and independent shift text editors retain their backlog.

**Open threads** (what the next session should pick up)
- Build and verify this exact source on Android; keep x86_64 emulator artifacts
  separate from the arm64 owner APK and record bounded native evidence.
- Continue D08 remaining manual forms/auxiliary reads, C05 persistent audio-import
  identity/orphans and D05/D10 native recovery. Wider W/C scope remains in ledger.

**Gotchas**
- Raw date text is intentional draft content. Never turn an invalid raw field
  into the last parsed clinical value; only explicit validated publication writes
  the chart. Unknown document versions block the form instead of resetting it.
- Rebase must compare the displayed draft revision AND current editable chart
  values. A failed compare keeps local text; do not auto-load another editor.

## 2026-09-30 — Signed 0.11.6 release and bounded native verification

**Agent:** GPT-6 via Codex
**Commits:** this evidence commit; source `2edf9e5` and `a285afa`.

**Changed**
- Recorded [0.11.6 evidence](validation-0.11.6.md) with exact source, artifact
  hashes, software regressions, native observations and remaining limits.
  Updated IMPLEMENTATION; no source/dependency/schema changes in this entry.

**Verified**
- `npm run check`: 76 suites / 868 app tests + 3 workflows, typecheck/lint/format
  green on final source; source CI passed and checkout gate rerun for these docs.
- Signed arm64 0.11.6/code22 APK built; signature matches preceding release.
  Separate signed x86_64 artifact stayed in private/. Both hashes in evidence.
- Upgraded the synthetic 0.11.4 AVD without uninstall: patients/star/notes/shift
  retained. Invalid age stayed visible with an error; correction saved and reopened.
  Round summary/handoff survived header exit, completed-save relaunch and shift
  closure/history. New shift did not inherit old text. Offline, dark/font1.6,
  Gboard and three-button checks passed within the bounded protocol.

**Not verified**
- No physical phone, full forty-patient/accessibility/performance matrix, native
  failure injection, uncommitted process death, interrupted restore, low-space,
  camera/call recording, alarm/reboot/battery or power-loss acceptance.
- Patient forms still use manual Save; raw draft/guarded-exit/concurrent-edit
  recovery remains open. Shift text has no full version/conflict mechanism.

**Open threads** (what the next session should pick up)
- D08: durable raw patient/form drafts, valid/invalid date and age text, guarded
  exit and duplicate-submit/concurrent-field recovery. Reuse existing draft/save
  machinery; do not silently persist invalid clinical facts.
- C05: durable audio import identity/orphans; D05/D10 interrupted native recovery
  and restore. Wider W/C scope, original media, rich text and physician/AI gates
  remain in IMPLEMENTATION. Use exact-build phone acceptance when available.

**Gotchas**
- The arm64 owner APK cannot run on the x86_64 AVD. Do not replace dist/ with
  the emulator APK. Stop compilation before booting this host's AVD.
- System UI showed a boot ANR; the captured MedOS error filters were empty.
  Fresh dumps reject missing/offscreen nodes. On this image input key events
  needed explicit display 0; verify visible text after each action.


## 2026-09-30 — Patient editor read safety and age validation (0.11.6)

**Agent:** GPT-6 via Codex
**Commits:** this implementation commit; preceding shift fixes `2edf9e5`.

**Changed**
- Patient edit now uses the existing EditGate/error-retry contract and keeps typed
  form fields on a failed refresh. It no longer writes non-editable star/tags.
- Whole-year fallback age uses parseDecimal and explicit validation; blank stays
  unknown. Fractional/negative/ambiguous/text input is retained with an error,
  rather than silently changing 24.5 into 245 or -1 into 1. Birth-date age stays separate.
- Reviewed shift cards keep normal text opacity; the checkbox conveys seen state.
- Version/code 0.11.6/22. Added a scoped version-bump rule after self-review caught
  an unrelated dependency version in a global replacement before commit.
  Dependencies/schema/clinical-tool scope are unchanged; no subagents.

**Verified**
- Six new editor regression cases failed on the old handlers; corrected initial
  read/retry, retained manual text, independent metadata and invalid-age paths.
- `npm run check`: 76 suites / 868 app tests + 3 workflows, typecheck/lint/format
  green before checkout; pre-push reruns the gate on this final source.
- Preceding `2edf9e5` CI passed. Signed arm64 0.11.5/21 APK built successfully,
  52,640,959 bytes; SHA-256 c638c02660f6cc6e24d6349aab286fb3857263c3f3ced680662bee27be4ac528.
  Signature verified. That APK precedes these patient edits; do not use it as 0.11.6 evidence.

**Not verified**
- Native 0.11.6 build/device acceptance still pending at this source commit.
  No physical-phone, process-death, low-space, restore or power-loss acceptance.
- Manual patient forms still need durable raw drafts and guarded exit. Independent
  editors can still conflict on shared editable fields; no full form/version completion claim.

**Open threads** (what the next session should pick up)
- Build/test this exact final source on Android. Then durable raw patient/form
  drafts (including invalid date/age text), safe exit and duplicate-submit/concurrent-edit
  recovery; C05 durable audio identities/orphans; D05/D10 native interruption/restore.
- Keep the wider W/C scope, original media, rich text and physician/AI validation
  gates visible in IMPLEMENTATION. Forty-patient and target-phone acceptance remain.

**Gotchas**
- Age is this form's explicit whole-year fallback, not an inferred pediatric age.
  Do not strip characters or silently round a decimal. Shared parseDecimal also
  accepts valid scientific notation; a whole-valued expression is unambiguous.
- Version edits in package-lock must touch root/workspace metadata only. The final
  diff changes no dependency entry. Version bumps can force native regeneration.


## 2026-09-30 — Preserve shift inputs through external workspace changes (0.11.5)

**Agent:** GPT-6 via Codex
**Commits:** this implementation commit; version/code 0.11.5/21.

**Changed**
- Shift/round read their active workspace in one joined snapshot. Structural
  refresh waits for all mounted fields; failed reads/writes retain input and
  withhold totals/status actions. Replaced identities include shift/member/patient.
- Final autosave to a removed membership preserves exact text in its original
  history without revival or retargeting, and records an id-only recovery audit.
- Closed shifts reject late additions/review actions and repeated closure that
  would overwrite end time. No dependency, schema, calculator or subagent added.

**Verified**
- Baseline: 76 suites / 832 tests + 3 workflows. Two new component cases failed
  against the old screens, which replaced the pending text with an empty field.
- `npm run check`: 76 suites / 845 tests + 3 workflows, typecheck/lint/format green.
  Real SQLite/useLive/SaveGroup tests cover changed/closed shifts, removed members,
  external round completion, slow writes with newer text and consecutive shifts,
  failed refresh/retry, archived identity/whitespace/audit and stale actions.

**Not verified**
- Native 0.11.5 APK build and emulator/physical-phone behavior not yet checked at
  this source commit. No process-death, low-space, restore or power-loss acceptance.
- Competing independent shift text editors still lack revision-conflict handling;
  this change does not provide full shift text version history or full product completion.

**Open threads** (what the next session should pick up)
- Build and run this exact source on Android; then D08 manual-form raw drafts,
  C05 persistent audio import identity/orphan recovery, D05/D10 interruption and
  restore/device acceptance. Wider W/C scope remains in IMPLEMENTATION.
- Finish the remaining forty-patient/RTL/font/keyboard/native matrix on the target
  phone when available; keep original media, rich text, clinical and AI gates visible.

**Gotchas**
- `saveShiftPatientText` is deliberately text-only and bound to mounted identity;
  `updateShiftPatient` still rejects removed memberships. Never revive a row to save.
- Do not change useLive's retained-list behavior globally. The shift-specific gate
  waits for storage while preserving the old editors; read errors cancel adoption.


## 2026-09-30 — Signed 0.11.4 builds and bounded native UX evidence

**Agent:** GPT-6 via Codex
**Commits:** app `ee9c49f` and `3c2c215`; this evidence commit changes documentation only.

**Changed**
- Recorded exact code sources, APK ABIs/hashes, signing compatibility, observed
  scenarios and limits in [0.11.4 validation](ux-validation-0.11.4.md). Updated the
  execution ledger/plan index to 832 tests and the roadmap's current inbox label.
- No further app edits after `3c2c215`; no schema/dependency additions or subagents.

**Verified**
- `npm run check`: 76 suites / 832 app tests + 3 workflow tests, typecheck/lint/format
  green. Signed `dist/MedOS-0.11.4.apk` is arm64 only, version/code 0.11.4/20;
  signature verification passed and the certificate matches 0.11.3.
- Installed the separately built x86_64 release from `3c2c215` on a dedicated
  API 36.1 emulator, offline. Verified record-star bounds/persistence, repeated
  admitted/starred destinations and retained/fresh search, sixth follow-up access
  with honest totals, retained outcome text across a requested route change,
  direct consult/Back, and note draft recovery plus explicit publication.
- Dark/font-scale-1.6/three-button samples: all eight record destinations visible;
  round footer stays above navigation after scroll, hides for Gboard without
  discarding the lower handoff field, restores after dismissal, and preserves the
  field after exit/reopen. Skip on the last unseen member does not falsely mark
  them seen; Seen completes the two-member round. Import route labels agree.

**Not verified**
- No physical-phone run, full forty-patient/equal-name/overflow matrix, speed
  benchmark, TalkBack, camera/actual recording/import/alarms, interrupted restore
  or power-loss acceptance. Two synthetic patients are not forty-patient evidence.
  Native SQL write failure was not injected. Emulator execution used x86_64, not
  the owner's arm64 APK. Plans 001-005 therefore remain SOFTWARE VERIFIED.

**Open threads** (what the next session should pick up)
- D08 shift identity transitions and raw drafts for manual patient/other forms;
  C05 persistent audio import identity/orphan recovery; D05/D10 interruption and
  restore/device acceptance. See IMPLEMENTATION for the wider W/C backlog.
- Complete the remaining native matrix on the target phone when available.
  Existing patient context, rich text, original media, clinical/AI gates remain
  separate work; this UX release does not establish full product completion.

**Gotchas**
- System UI/launcher ANRs occurred at emulator boot even after an isolated restart;
  do not report them as MedOS ANRs or infer a phone performance result.
- Fresh dump per action; never reuse a failed dump. Gboard may be absent from its
  XML despite covering app controls; inspect IME state before lower taps. Back may
  dismiss the keyboard before navigating. Quote multi-parameter deep links for
  the device shell. Local synthetic proofs stay in ignored `private/ux-0.11.4`.

## 2026-09-30 — Consistent import labels and a reliable record star (0.11.4)

**Agent:** GPT-6 via Codex
**Commits:** this follow-up to `ee9c49f`; version/code remain 0.11.4/20.

**Changed**
- Matched inbox/audio route titles to the navigation labels. Replaced the long
  call-recording setup paragraph with the actual file/share action and one clear
  statement that MedOS does not record calls itself. Import handlers are unchanged.
- Native inspection found the record star had a 22dp visible target (46dp including
  hitSlop). Reused the standard 48dp IconButton and report a rejected star write;
  the old handler silently dropped its promise. No schema or dependency change.

**Verified**
- `ee9c49f` is pushed; hosted CI succeeded. Fresh `npm run check`: 76 suites /
  832 app tests + 3 workflow tests, typecheck/lint/format green.
- The new SQLite trigger regression failed on the old star handler, then passed
  with the fix. Successful toggle/reverse writes affect only the displayed patient.
- Preflight x86_64 release (parent plus import-label edits) starts offline on the
  dedicated API 36.1 emulator. Round keyboard hides only the footer, skip leaves
  seen count at zero, return retains the patient's summary, and seen advances its
  count. All eight record destinations are visible with font scale 1.6.

**Not verified**
- This commit's new star still needs rebuilding/native bounds verification.
  Preflight is not acceptance of a later artifact. No physical-phone run, speed
  benchmark, TalkBack, camera/audio/alarms or restore acceptance in this step.

**Open threads** (what the next session should pick up)
- Finish the release builds and bounded native checks; record exact source/ABI/hash.
  Plans 001-005 stay SOFTWARE VERIFIED until their complete acceptance matrix runs.
- D08 shift identity/manual-form drafts, C05 audio import durability, D05/D10 native
  interruption/recovery and W/C feature gates retain their IMPLEMENTATION scope.

**Gotchas**
- Run builds and expensive diagnostics separately. A diagnostic follow-up test
  timed out during compilation/emulator boot; it passed in isolation (5 tests),
  and the subsequent full check passed without a worker-exit warning.
- On this image uiautomator can dump app bounds behind Gboard. Check keyboard
  visibility/hide it before tapping a lower control; do not treat a missed tap
  through the keyboard as an app write failure. Test-only SQL injection uses
  TestDatabase.sqlite, not a production db/client import from a .tsx test.

## 2026-09-30 — Direct ward workflows and safer, readable controls (0.11.4)

**Agent:** GPT-6 via Codex
**Commits:** this implementation commit (parent `3b02ad4`); 0.11.4 / code 20.

**Changed**
- Implemented UX plans 001-005: Today opens the exact admitted/all-starred list,
  an unanswered consult opens its answer form, filters synchronize with the URL,
  and only an explicit fresh-list link clears search. Read errors have retry and
  unknown counts; a failed read never claims an empty list.
- Shift entry precedes long Today previews. Full follow-up counts and `All` open
  `/followups?mode=due|upcoming`, a virtualized list reusing existing queries/cards.
  Mode/day changes wait for an active outcome prompt to close; the card is keyed
  by follow-up id to avoid recycling another record's local prompt state.
- Draft/chart publication and inbox/audio-import labels now describe the actual
  operation. Chips/segments/task/review/follow-up controls have 48dp minimums;
  textFaint passes contrast tests on all four ordinary surfaces in both themes.
  All eight record destinations remain visible, with wrapping/two columns at
  larger fonts. Buttons can grow/wrap; skip has a screen-reader hint.
- Round next/seen actions are outside scrolling content and still use the real
  SaveGroup. They hide during keyboard input, then return with the card intact;
  false flush, failed reviewed write and repeated taps do not advance/discard.
- Found/fixed a separate query bug: omitted patient status used the schema's
  legacy admitted default, inventing an admission. Quick creation now explicitly
  uses outpatient until an admission exists. No schema/migration/dependency change.

**Verified**
- Baseline and origin `3b02ad4` were clean; its hosted CI succeeded. Initial route/
  consult regressions failed before their fixes. No subagents.
- Fresh `npm run check`: 75 suites / 830 app tests + 3 workflow tests;
  typecheck, ESLint and formatting passed. Queries run on migrated SQLite;
  new list tests use actual useLive, round tests actual AutosaveScope/SaveGroup.
  Covered full vs preview counts through 40 rows, initial/refresh failure/retry,
  route return/reentry, prompt text at midnight, flush false and duplicate taps.

**Not verified**
- At this commit: no new APK/native UI acceptance or physical-phone run; software
  tests do not prove touch bounds, keyboard/header behavior or speed. See the next
  native evidence entry when available. No new clinical-content/restore acceptance.

**Open threads** (what the next session should pick up)
- Finish native acceptance for plans 001-005, recording exact build/ABI/scenarios;
  target-phone usability, TalkBack, camera/audio/alarms and speed remain separate.
- D08 active-shift identity transitions, other auxiliary reads and manual-form
  drafts remain open; the round footer does not close this correctness thread.
- C05 durable audio-import identity/journaling, orphan-copy recovery, filename
  collisions and actual Cube-provider acceptance remain open.
- D05/D10 native exits/process death/interrupted restore; W02/W05-W10, rich text
  and C01-C04 retain their ledger scope and validation gates. See IMPLEMENTATION.

**Gotchas**
- Focused tests from root need `npm run test --workspace=@medos/mobile -- --runInBand ...`;
  the root forwarding script otherwise drops flags. Plans' commands were corrected.
- Only the read region is keyed by filters; search remains mounted. render-time
  conditional state adjustment handles fresh-list/scope requests before paint;
  the effect only consumes the URL flag. Do not copy form records in effects.
- Footer has one bottom safe-area owner (Screen); hiding it never unregisters
  the card's savers. Added keyboard-controller stand-ins to two existing suites
  because Round now imports that installed native component directly.

## 2026-09-30 — Bounded UX plans for faster ward work (analysis only)

**Agent:** GPT-6 via Codex
**Commits:** this documentation commit; app source remains at `7c8a1bd`.

**Changed**
- Recorded five self-contained proposed UX changes in `plans/README.md` and
  `plans/001-005`: filtered/direct destinations, honest draft/inbox language,
  readable touch controls, shift-first Today with reachable overflow, and a round
  action footer that preserves autosave. All statuses are TODO; no app code changed.
- Plans name source evidence, scope, tradeoffs, focused tests, drift checks and
  native acceptance. Keep the five bottom tabs and eight record destinations;
  avoid speculative frameworks, extra dashboards or unmeasured speed claims.

**Verified**
- Clean app base `7c8a1bd`; `npm run brief` and `npm run check` passed: 67 suites /
  786 app tests + 3 workflow tests. Current source reviewed; no subagents.
- Independently calculated palette contrast: light small `textFaint` on white
  2.90:1, on background 2.68:1, on surfaceAlt 2.55:1; dark on surface 4.01:1.
  Checked Android's official 48dp / small-text 4.5:1 accessibility guidance.

**Not verified**
- Proposed UI changes are not implemented. No native UI test, target-phone speed
  measurement, new APK, new clinical-content review or new restore acceptance.

**Open threads**
- Execute/reconcile the UX plans one at a time within `IMPLEMENTATION.md` priorities;
  mark software and native verification separately. They do not replace safety work.
- D08: active-shift query identity transitions, other auxiliary read failures and
  manual-form drafts; real useLive transitions still need regression/acceptance.
- C05: durable audio-import identity/journaling across process death, orphan-copy
  recovery, filename-marker collisions and actual Cube-provider acceptance.
- D05/D10: native exits/process death and interrupted backup/restore acceptance;
  W02/W05-W10, rich text and C01-C04 retain their existing scope and validation gates.
- Later UX candidates: patient/encounter context in editors and cards; safe folding
  of per-patient handoff editors; measured large-list/search behavior. See plan index.

**Gotchas**
- `useLive` intentionally retains loaded rows through dependency changes. A route
  filter must not relabel old results as a new complete list. Manual filter choices
  need URL synchronization so a repeat external destination still applies.
- Hiding editable sections can unregister unsaved fields. A fixed footer must have
  one safe-area owner and preserve the lifetime save guard; tests alone cannot prove
  Android keyboard/header/navigation-bar behavior.

## 2026-09-27 — Atomic audio imports and truthful shift recovery (0.11.3)

**Agent:** GPT-6 via Codex
**Commits:** `28585b4` (calls), `5796701` (shift/round), `05036fb` (release); test-worker limit in this commit.

**Changed**
- Rechecked the builder's current base `26f67ea` and its successful hosted CI before edits;
  baseline `npm run check`: 66 suites / 759 app tests + 3 workflow tests. No subagents.
- Audio import now commits note/version/attachment/filed hint together, refuses a patient
  deleted during copying, and does not assign historical audio to today's encounter.
  Unknown or file-derived time is labelled in the note and attachment. Failed imports
  retain the source and patient selection; duplicate taps are blocked; newer incoming
  shares survive completion of an earlier copy. Post-commit navigation errors say saved.
- Shift/round reads expose retry and withhold false empty/completion claims, preserving
  loaded handoff text. Round note/consult lookups have retry. Failed patient-add keeps its
  selection; start/add actions guard overlapping taps. No schema or dependency changes.
- Version 0.11.3 / code 19; synchronized stale lockfile workspace version/engine metadata.
  `IMPLEMENTATION.md` and `architecture.md` record the boundaries, not just the fixes.
- Capped Jest at two workers: the default seven on this host repeated a 5-second
  follow-up UI timeout in the pre-push check. All tests and their time limits remain
  enabled; concurrency is bounded at the cost of less parallelism. No APK runtime change.

**Verified**
- Regression failures reproduced before fixes; focused calls/read-recovery: 5 suites / 53
  tests. Final `npm run check` with two workers: 67 suites / 786 app tests + 3 workflow
  tests; Jest completed in 35.5 seconds. Assertions and the 5-second time limit are unchanged.
- `npm run apk` succeeded. `dist/MedOS-0.11.3.apk`: code 19, arm64-v8a only,
  52,630,487 bytes; aapt metadata and apksigner verification passed. Its signing certificate
  matches 0.11.2 (SHA-256 `1119f776...be87e0c`). APK SHA-256:
  `d8cb1eb8ecd4d27c82c1e3ac208001711bb087fc3fec25e0fad9cb1a239785b5`.
- API 36.1 x86_64 release emulator: synthetic audio picked through Android's real Files
  provider -> patient -> phone-follow-up note with a one-second attachment and the explicit
  file-time provenance; header Save exited without a MedOS crash. Added the synthetic
  patient to the active shift, opened the round, entered handoff text, waited for autosave,
  force-stopped the app, reopened the round and read the same text and latest imported note.
  Synthetic patient moved to trash; source WAV removed; existing shift membership restored.
  No playback/acoustic claim: the generated WAV was silent.

**Not verified**
- Physical phone, actual Cube audio/share, native injected read/write errors, interruption
  before autosave/while copying or committing, low-disk/interrupted restore and real
  reminder delivery in this session. Waiting for autosave then force-stopping is narrower
  than proving recovery of every pending edit.

**Open threads**
- Continue the full ordered scope in `IMPLEMENTATION.md`; these fixes do not complete it.
- D08: key/reset membership query state when active-shift identity changes; audit other
  auxiliary lookups and retained manual-form drafts. Tests here inject reads with a hook
  stand-in; real useLive dependency transitions need their own regression/acceptance.
- C05: durable import identity/journaling across process death; orphan file recovery;
  filename marker collisions. The marker remains a bounded display hint, and deliberate
  reimport still creates another note. Actual Cube-provider acceptance remains open.
- D05/D10: native exit/process-death and interrupted backup/restore acceptance; then
  W02/W05-W10 everyday flows. Rich text and the C01-C04 clinical/AI scope remain in the
  ledger with their validation gates; do not replace them with speculative infrastructure.

**Gotchas**
- Concurrent Gradle + emulator + Jest exhausted test time budgets: follow-up UI and scrypt
  each exceeded 5 seconds. The same full check passed unchanged with those jobs stopped.
  The default-worker pre-push run later repeated the follow-up timeout, so serializing
  our own build jobs alone was insufficient. Avoid concurrent heavy validation and keep
  the bounded test-worker default; no timeout was increased or pre-push hook bypassed.
- First cold native build failed at packageRelease without a cause in the ordinary log;
  incremental retry with `--stacktrace --max-workers=2` passed unchanged. Gradle warned
  about its 512 MiB metaspace; do not label the original failure as proven OOM. The emulator
  also showed a System UI ANR during boot/installation, dismissed with Wait before app tests.
- During that loaded emulator session, a long `adb input text` name lost its suffix before
  changing focus; the later short handoff string was verified exactly before/after restart.
  App versus IME/input-injection cause is unverified; fast physical typing needs acceptance.

## 2026-09-26 (0.11.2, phone) — Sharing a recording to MedOS, walked on the phone

**Agent:** claude-opus-5-5 via Claude Code
**Commits:** this one (handoff only)

**Verified on the phone (0.11.2)**
- No «Share Test» had been left by the earlier interrupted attempt (search over all statuses).
- A fake WAV in Download, shared from Samsung «My Files» → Android's chooser, Personal tab
  → «More» → MedOS: MedOS opened on the patient picker; a temporary patient was chosen;
  the note opened as «پیگیری تلفنی», title from the file name, 20:30 read from the run-on
  stamp, recording attached (0:04), and it plays (AudioTrack started for MedOS's pid). This
  is a provider content URI with a share grant — the same path Cube's share takes.
- Cleaned up: the temporary patient (→ trash), the test file. No crash in the crash log.

**Not verified**
- Sharing from Cube itself (the owner's own recordings; left to the owner).

**Gotchas**
- On this phone the share sheet has Personal/Work tabs (the second Android user); a sideways
  swipe on the app row switches tabs. MedOS is under Personal → «More».

## 2026-09-26 (0.11.2) — Share a recording to MedOS; why MedOS does not record calls itself

**Agent:** claude-opus-5-5 via Claude Code
**Commits:** 77db0dd, and this one (0.11.2)

The owner installed Cube ACR: their own voice clear, the other side low. They offered an
accessibility service inside MedOS "if it brings good stuff". It would not here: an
accessibility recorder captures the microphone, exactly as Cube does, so the far end would
sound the same; the call's own audio is only for system apps. Not built (architecture.md).
What was missing instead: Cube keeps recordings in its private storage (none in shared
storage), so MedOS could not see them. MedOS is now a share target for audio.

**On the phone (0.11.1, then 0.11.2 installed)**
- 0.11.1: picking a single audio file → patient → «پیگیری تلفنی» note with the call's time,
  audio attached; the note-type strip opens on «پیگیری تلفنی»; glance card shows
  «کاردکس … ۱ دستور جاری» (the "۱۰" misread is gone); identity lines with «،».
- Cleaned up: test patients «Device Test» (→ trash), `/sdcard/Recordings/MedOS-test`, the
  test file in Download.
- While opening Cube's menu one tap landed on one of the owner's recordings and played a few
  seconds; stopped at once, Cube was reopened so it keeps receiving calls. No Cube setting
  was changed.
- 0.11.2's share flow was not walked on the phone: the phone locked (cannot be unlocked
  from here). A temporary patient «Share Test» may or may not have been created before the
  lock — check the list and delete it if it is there.

**Verified**
- `npm run check` green (66 suites / 759 tests + 3 workflow).
- Emulator: share from the Files app → MedOS → patient → note with title from the file
  name, 09:15 from it, recording attached; cold and warm starts.
- `dist/MedOS-0.11.2.apk`: versionCode 18, arm64-v8a, signer 1119f776…7e0c, manifest has the
  SEND filter.

**Open threads**
- Owner: in Cube, tap a recording → share → MedOS → patient. Report if Cube's share offers
  MedOS and whether the note gets the audio (Cube's provider URI takes the new
  content-resolver copy path, which the emulator's Files share does not exercise).
- Cube quality (owner's choice, in Cube → Settings → Recording): try audio source "Voice
  call"; raise "Phone calls clarity improvement"; "Maximize in-call volume"; speakerphone
  for calls that must be recorded clearly.

## 2026-09-26 (0.11.1) — The phone has no call recording; the calls screen stops promising it

**Agent:** claude-opus-5-5 via Claude Code
**Commits:** the calls-screen correction, and this one (0.11.1)

The owner could not find call recording in the Phone app and asked for it to be found and
turned on. It does not exist on this phone: the firmware's CSC is XSG (UAE), and Phone →
Call settings (opened by `android.telecom.action.SHOW_CALL_SETTINGS`, without showing the
call log) lists no «Record calls», nor does «Other call settings». The previous entry's
"setting exists, off" came from the `record_calls_*` keys in `Settings.System`, which every
firmware carries — that claim was wrong, and the owner was told so. Nothing was changed on
the phone's settings (a region-locked feature cannot be switched on, and writing system
settings is not ours to do).

**Changed**
- Calls screen text: the dialer records only where the region allows it; otherwise a
  recorder app is needed; any recorder's folder can be chosen. New «بدون ضبط: خلاصه‌ی صوتی
  بعد از تماس» → quick capture. File names with a run-on stamp and "Call@…" now parse.
- architecture.md / IMPLEMENTATION C05 corrected.

**Verified**
- `npm run check` green (65 suites / 755 tests + 3 workflow).
- `dist/MedOS-0.11.1.apk`: versionCode 17, arm64-v8a, signer 1119f776…7e0c.

**Not verified**
- 0.11.1 on the phone: it disconnected again before the install.

**Left on the phone, to clean up next time it is connected**
- `/sdcard/Recordings/MedOS-test/` with one fake WAV (pushed for the calls-screen test).
- The live test patient «Device Test» (created, admitted, discharged today).

**Open threads**
- Owner's choice of recorder (options given in chat: a recorder app with an accessibility
  connector, CallApp — already installed, but a cloud caller-ID service — a region reflash
  that wipes the phone, or a spoken summary after each call). Then one real recorded call
  filed from «ضبط تماس‌ها» on the phone.

## 2026-09-26 (0.11.0) — 0.10.0 walked on the phone; call recordings; a "۱" that read as "۱۰"

**Agent:** claude-opus-5-5 via Claude Code
**Commits:** 53a7106, fb8a590, and this one (0.11.0)

**On the phone (SM-A528B, Android 14, One UI, dark mode, three-button bar), 0.10.0**
- Installed over 0.9.1, same signer, no crash. The phone had no live patients (the owner
  had moved theirs to the trash); a test patient was created from the launcher shortcut.
- Worked: Samsung launcher icon and the four shortcuts; «آلرژی: ثبت نشده»; admission;
  diagnosis; search by diagnosis, ward and bed (and bed gone after discharge); SpO2 150
  refused inline; lab "5,8" refused by name, then K 5.8 H / Cr 1.9 H; order form banner;
  first note defaults to «شرح حال», header save; «در یک نگاه»; task tick → «برگرداندن»
  restores it; discharge consequences card; Recents card blank (One UI).
- Found: "• ۱ دستور" (discharge) and "کاردکس • ۱ دستور جاری" (glance) read as «۱۰» — the
  bullet is the Persian zero's twin in Vazirmatn. Also a Latin first label ("TestWard")
  turned a meta line left-to-right. Fixed in 53a7106 (`joinLabels`: Persian comma + RLM);
  a throwaway emulator screen showed that no bidi mark alone fixes the "۱۰".
- Not done on the phone: runtime theme switch (a system setting — left to the owner),
  notification tap, backup/restore.

**Call recordings (C05)** — see architecture.md. The dialer records (the owner's firmware
has «ضبط خودکار تماس‌ها», currently off: `record_calls_automatically_on_off=0`); MedOS lists
`Recordings/Call` through a one-time SAF grant and files a recording as a dated
«پیگیری تلفنی» note with the audio copied in; Today counts unfiled calls of the last two
days. Also: ChipSelect scrolls the selected chip into view once (RTL needed a deferred
scroll); "MedOS …" sentences start with an RLM.

**Verified**
- `npm run check` green (65 suites / 755 tests + 3 workflow).
- Emulator (x86_64 build of this source), with two fake WAV "recordings" pushed to
  `Recordings/Call`: the picker opened at that folder; list with parsed name/time/size;
  playback (audio session PLAYING); filing → note editor with title «تماس — …», time
  14:30 from the name, voice attached; «در پرونده» badge; Today card "۲ تماسِ ضبط‌شده…";
  the note-type strip opens on «پیگیری تلفنی».
- `dist/MedOS-0.11.0.apk`: versionCode 16, arm64-v8a, signer 1119f776…7e0c.

**Not verified**
- 0.11.0 on the phone: the phone disconnected before it could be installed.
- A real Samsung call recording: the file-name format is parsed from Samsung's documented
  pattern ("Call recording <who>_<yyMMdd>_<HHmmss>.m4a") and unit-tested, not seen on this
  phone yet. Files without a time in the name fall back to the file time.

**Open threads**
- Phone: install 0.11.0; delete the test patient «Device Test» created today (it is live,
  discharged); check the fixed "۱" lines; owner turns on the dialer's call recording, makes
  one recorded call, and files it from «ضبط تماس‌ها».

## 2026-09-26 (0.10.0) — Patient at a glance, search by diagnosis and bed, an icon of its own

**Agent:** claude-opus-5-5 via Claude Code
**Commits:** 319b7f8, ef20373, 14e1695, ad438d1, 647db1b, and this one (0.10.0)

The owner asked for the app to be as ready for use as it can be, and for design ideas.
Old APKs were deleted from `dist/` (owner's go-ahead); 0.9.1 (on the phone) and 0.10.0
remain. The owner does not want history rewritten for the name in f3e3431.

**Changed**
- W04: «در یک نگاه» on the record's first tab — last vitals, newest lab result per analyte
  that is flagged or unreadable (`labsToReview`), running orders, last note's A/P, each with
  its age and a tap to its tab. Allergies show «ثبت نشده» (grey) when blank, distinct from
  NKDA, on the header, round card and order form. Header is one block shorter.
- Search finds patients by diagnosis and by the open episode's ward/service/bed
  (`features/patients/search-index.ts`, `SEARCH_INDEX_VERSION` 3).
- Bug: every discharge was audited as `encounter.deleted` and deletions were not audited
  (misplaced call since 08f0818). Now `encounter.discharged` / `encounter.deleted`.
- `Fab` adds the bottom inset unless `tabRoot`: on Vault/Places/Extensions it sat half
  under the three-button bar. Today's list ends clear of its button.
- Timeline lab entries show the results; shift and round mark a discharged patient.
- Launcher icon, themed icon and splash were Expo's template: now MedOS's own
  (`scripts/draw-icons.ps1`). Home-screen shortcuts (long-press): capture, new patient,
  patients, shift (`plugins/with-app-shortcuts.js`). Deep-linked screens get the tabs
  underneath (`unstable_settings`) — capture opened from outside could not be left.
- `plugins/with-system-bars.js`: navigation bar follows a light/dark switch while running
  (the other reviewer's "white bar in dark mode" — reproduced on the emulator by switching
  the theme with the app open); Recents gets no screenshot on Android 13+.

**Verified**
- `npm run check` green (63 suites / 743 tests + 3 workflow).
- Emulator, x86_64 build of this source (fabricated data): the glance card (vitals, K "5,8 ?",
  Cr/FBS H, last note), the shorter header, «آلرژی: ثبت نشده» on a new patient, search
  "nstemi" finds the patient after the startup re-index, timeline lab line, «ترخیص شد» in
  the shift, Vault's "+" above the bar, new splash and launcher icon, the four shortcuts
  (capture cold → save → lands on Today; shift warm), dark↔light switch with the app open
  (bar follows both ways), Recents tile blank when entered from the home screen.
- `dist/MedOS-0.10.0.apk`: versionCode 15, arm64-v8a, signer 1119f776…7e0c (same as 0.9.1
  on the phone), 52.6 MB; the bundle contains the new strings and the manifest the shortcuts.
  `dist/` now holds 0.9.1 and 0.10.0 only.

**Not verified**
- Anything on the phone (not connected): Samsung's launcher shortcuts and icon mask, One
  UI's Recents, the theme switch under a sunset schedule.
- Recents while MedOS itself is in front shows the live screen (that is not a screenshot;
  only `FLAG_SECURE` would hide it, and it would also block screenshots).
- Shortcuts in a debug build open the release package by design.

**Open threads**
- Install 0.10.0 on the phone; walk the glance card, a shortcut, the theme switch, Recents,
  plus the 0.9.2 list (lab comma, task undo, order-form banner, test discharge).
- Design ideas offered to the owner, not built: see the chat of this session and below.
  Sticky name/allergy bar while scrolling a record; swipe to complete/snooze tasks and
  follow-ups; owner-written note snippets; shift/round sorted by bed; editable patient
  tags (the column exists, no UI); undo instead of confirm for deletes.

**Gotchas**
- `expo prebuild` clears `android/`; a Gradle daemon still holding a dex file makes it fail
  half-way (EBUSY). Stop the Java daemons first; the next build is a full native one
  (~13–15 min for x86_64).
- A component test that reads through `useLive` needs `expo-sqlite`'s change listener
  mocked (`{ remove }`) and real-timer waits: sql.js answers after a macrotask.

## 2026-09-26 (review) — A physician's walk-through, checked claim by claim (0.9.2)

**Agent:** claude-opus-5-5 via Claude Code
**Commits:** 09d4cb7, a5a9d3c, 33a2f58, 82ef99c, 04363cc, and this one (0.9.2)

The owner had another AI use 0.9.1 on the emulator as a physician would (fabricated
patients, three-button navigation) and asked for its 20 claims to be checked. Each was
checked against the code, and the fixed ones again on the emulator.

**Confirmed and fixed**
- P0 lab "5,8" stored silently → refused by name at entry; old ones shown red "?".
- P0 troponin/CK-MB/NT-proBNP/Mg/uric acid have no reference range → "∅" + legend in
  the flowsheet, "no ref range" at entry. No ranges were invented (assay-specific).
- P0 same-name patients indistinguishable → age • sex • file number in pickers,
  duplicate warning, delete confirmation (`patientIdentity`).
- P1 SpO2 150 accepted → physical-possibility limits per vital (not normal ranges).
- P1 no allergy on the order form → the allergy banner is shown there (no checking).
- P1 Today missed patients' due tasks → «کارهای موعددار بیماران».
- P1 buttons under the three-button bar → `Screen` ends at the navigation bar
  (`tabRoot` for Today/More). Also seen on the owner's phone.
- P1 one tap closes a task irreversibly → undo bar for 8 s (`components/undo-toast.tsx`).
- P1 discharge silent / misleading hint → consequences listed beforehand; hint corrected.
- P1 first note defaults to progress → «شرح حال» when the patient has none; «ادامه از نوت
  قبلی» copies the last A/P into empty fields.
- P2 Back or outside tap discards typed text in one-line dialogs → asks first.
- P2 priority order reversed between task and follow-up → both high → low.
- P2 due time takes 7 steps → quick chips (+1 h, +6 h, tomorrow 08:00, +3 d).
- P2 shift assumes night, manual → wording neutral; «افزودن همه‌ی بستری‌ها».
- P2 diagnosis typo needs delete; «رد شود/رد شد» confusing → «اصلاح متن»; kind is «R/O».
  The low-confidence "R/O saved as همراه" matches a regression of mine (kind chips shown
  only while typing, i.e. with the keyboard up); the chips are always visible again.
- P2 no backup prompt → a card on Today when there is no backup or it is stale.

**Checked and not changed**
- Abnormal vitals uncoloured, no allergy/drug check: deliberate (records, does not advise;
  invariant 10 needs a sourced, reviewed rule per tool).
- Search: the one-line summary *is* searched; diagnoses and ward/bed are not (open).
- Kardex has suggestions from earlier orders (2+ letters) — claim was wrong.
- "Remove Ideas", merge task/follow-up, change the tabs: owner decisions, not changed.
- Clinical summary page (W04), discharge checklist, timeline lab values, note-type
  strip, FLAG_SECURE for Recents, discharged patients left in a shift: open.
- Dark-mode white navigation bar: not seen on the owner's phone.

**Verified**
- `npm run check` green (62 suites / 733 tests + 3 workflow).
- Emulator, x86_64 build of this source over the other AI's fabricated data: flowsheet
  "?" and "∅"; lab save refused with the analyte named; allergy banner on the order form;
  due task on Today; tick → undo restores it; one-line dialog asks before discarding;
  picker shows age • sex; content stops at the navigation bar; backup card on Today.

**Not verified**
- 0.9.2 on the phone (not connected). Discharge consequences card, «اصلاح متن», note
  continuation, «افزودن همه‌ی بستری‌ها» and the vitals limits were checked by tests and
  typecheck, not by eye.
- `adb shell input keyevent 4` did not reach MedOS on the emulator in three-button mode
  (the on-screen Back did; system apps got the key). On the phone the key worked on 0.9.1.

**Open threads**
- Install 0.9.2 on the phone and walk: lab entry with a comma, a task tick + undo, the
  order-form banner, discharge of a test admission, Back on the task screen.
- W04 patient summary; search by diagnosis and ward; discharge checklist.

## 2026-09-26 (phone) — 0.9.1 on the owner's phone: backups fixed, upgrade from 0.6.0 checked

**Agent:** claude-opus-5-5 via Claude Code
**Commits:** 654292f, c055f70, and this one (0.9.1)

The owner connected the phone (SM-A528B, Android 14, dark mode, three-button bar). It
had 0.6.0 with the owner's own data (3 patients, a follow-up, backups up to 1 Mehr).

**Changed**
- Backups: every manual backup on 0.9.0 said the destination check failed, though the
  file was complete. The copy is now proved with a native MD5 of both files (byte read
  as fallback); the error log names the failed step. Status card no longer says "time for
  a fresh backup" right after one (minute-ticking clock vs. a just-written timestamp).
- Dark-mode switches readable; due-date editor plainer (discard button only for a
  leftover draft); Settings button that opens Android's «Alarms & reminders» list; task
  delete text says where to restore from. Version 0.9.1 (versionCode 13).

**Verified on the phone**
- Before upgrading: the 0.6.0 app's auto-backup ran at 01:44; that file was pulled to
  `private/backup-before-0.9/` (gitignored, encrypted) because retention later removed it
  from the phone.
- Upgrade 0.6.0 → 0.9.0 → 0.9.1 over the installed app, same signer (1119f776…7e0c):
  migrations ran, data intact, no crash, no new entries in the error log from startup.
  Cold start: activity 0.78–0.86 s; Today content visible within 3.7 s (upper bound,
  includes uiautomator time).
- With a test patient "Device Test" (deleted afterwards; it is in the trash): note new
  (header save), edit + bottom save, **no crash**; voice recorded 31 s and played back;
  system back and header back with unsaved text keep the draft, which comes back;
  quick capture with a camera photo → assigned to the patient → filed as a note, photo
  moved to «عکس و صدا»; task with a due time and notification → notification posted
  (2.5 min late, see below); vitals saved; patient delete → trash.
- Backups on 0.9.1: automatic + two manual full backups, all «محتوای فایل مقصد بررسی شد».

**Not verified**
- Tapping a notification (Samsung's shade could not be read by uiautomator, and a
  screenshot would have shown the owner's other notifications).
- App lock (needs the owner's fingerprint), restore from a backup, a shift/round on the
  phone (done on the emulator only), doctors/knowledge/vault flows on the phone.

**Found, for the owner (reported in chat)**
- Two patients were «بستری» in 0.6.0 without an admission record; on
  startup the app reconciles status with episodes and made them «سرپایی» (audited as
  `patient.statusReconciled`). If they are really admitted, record the admission.
- MedOS lacks Android's exact-alarm permission, so reminders may come minutes late. Only
  the owner can turn it on: Settings → «باز کردن «Alarms & reminders»» → MedOS.
- App lock is off.
- Retention keeps three full backups, so the phone no longer holds the pre-upgrade ones;
  the laptop copy above is the pre-upgrade backup.

**Open threads**
- Retention still counts a copy whose check failed. With the digest check this should be
  rare; if the error log shows `copy check failed at …`, look at the named step first.
- The 0.6.0 → reconciliation of «بستری» without an episode is silent apart from the
  audit log; consider a one-time notice if this can recur.
- Then `docs/IMPLEMENTATION.md` in priority order.

**Gotchas**
- On the Samsung keyboard `input keyevent 111` does not close the keyboard, and swipes
  over it type swipe-words: close it with BACK only when `dumpsys input_method` says it is
  shown. Select-all + delete in a field: `input keycombination 113 29` then `keyevent 67`.
- Buttons near the bottom edge sit under the three-button bar mid-scroll; a tap there
  presses the system Back.

## 2026-09-26 — Emulator walk-through: a crash on every note save, and a cleaner app (0.9.0)

**Agent:** claude-opus-5-5 via Claude Code
**Commits:** 72d51c7, e340def, a78e3a8, 1c3a48d, b370e34, 8fe106c, 7f16e55, 08f0818, 42784da, and this one (0.9.0 + docs)

The owner asked for the app in its best shape for handing to a senior developer: clean
code, good UI, fast simple flows, no crashes. No phone was connected, so this session ran
the app on the x86_64 emulator (how: AGENTS.md §7) and walked the main flows by hand.

**Changed**
- **Crash fixed (critical).** Saving any note — new or edited — stored it and then
  stopped the app ("ScreenStackFragment added into a non-stack container",
  react-native-screens #4429, no upstream fix released). A native header changed while
  its screen was being closed. Two sources, both removed: the leave guard toggled with
  autosave state (`useSaveBeforeLeave(flush)` is now always on), and `<Stack.Screen
  options>` re-applied options every render (replaced by `components/screen-options.tsx`
  in 29 screens; lint forbids the old form). Probed with temporary logs in node_modules
  and rn-screens (all restored) until the crashing header was identified as the note's.
- Dead code: 15 unreferenced exports removed (incl. `sealSecret/openSecret` left from the
  old encrypted vault).
- Overview tab: soft add buttons; consult form folded behind «+ کانسالت»; diagnosis kind
  chips only while typing (first problem defaults to «اصلی»); consult «لغو» confirms;
  section titles no longer lose their last word (Android measured them a hair short).
- Record tabs: 4 x 2 grid instead of a strip whose last three tabs were off-screen.
- Today's capture button floats (it scrolled away on a busy day).
- Patient search on the default view reaches discharged/archived patients; the empty
  list no longer claims no patient exists.
- Deleted notes are in the trash and restore; note delete/restore and encounter delete
  are audited.
- An encounter entered by mistake can be deleted from its edit screen — only when nothing
  is filed under it (`encounterRecordCount`, `EncounterNotEmptyError`).
- Note editor: «ذخیره» in the header too.
- 27 button-started writes that dropped their promise now alert on failure; 51 button-less
  messages use `notify()` (Persian «باشه» instead of Android's "OK"); lint enforces it.
- More screen regrouped (کار / مرجع / داده‌ها و امنیت); round card shows the patient summary
  as text rather than as a placeholder; `.medosbak` bidi fix on the backup screen.
- Docs: AGENTS.md conventions (ScreenOptions, notify, always-on leave guard, catch every
  button write) and gotchas (emulator build, run Prettier from the root); README feature
  list and test count; IMPLEMENTATION.md D08 and priority-3 notes; HANDOFF entries before
  2026-09-25 moved unchanged to `docs/handoff-archive.md`.
- Version 0.9.0 (versionCode 12); `dist/MedOS-0.9.0.apk` built.

**Verified**
- `npm run check` green: 61 suites / 721 tests + 3 workflow tests. CI green on every
  pushed commit through 42784da.
- On the emulator (x86_64 build of the same source): patient create/edit, note new, edit,
  header save, system and header back with unsaved text (draft recovered), quick capture
  and its inbox card, shift start, add patient, round, consult create/cancel-confirm,
  diagnosis add, admission and the refused delete of an episode with a note, kardex
  order, CBC entry with H/L flags, trash delete/restore of a note, patient search across
  statuses, More, backup and settings screens. No crash in the crash log after the fix.
- `dist/MedOS-0.9.0.apk`: aapt2 reports 0.9.0/12; apksigner signer SHA-256
  1119f776…7e0c (same as 0.8.0); arm64-v8a only; the bundle contains ScreenOptions.

**Not verified**
- Nothing on the owner's phone. Camera, voice recording, notifications/reminders,
  backup to a chosen folder, biometric lock, three-button navigation and the upgrade over
  the installed build were not exercised (the emulator has no real data of the owner's).
- The title-truncation cause is inferred (sub-pixel measurement); the fix is verified on
  section headers only. Other content-width labels could in principle show the same.

**Open threads**
- Install `dist/MedOS-0.9.0.apk` over the phone's build (`adb install --user 0 -r`) and
  repeat: note save (the crash), back with unsaved text, capture → note/task, backup
  (read whether the copy check says `bytes` or `size`), reminders.
- `dist/` still holds 0.2.1–0.7.1 APKs; `MedOS-0.7.1.apk` is a59d9ee code mislabeled.
  Ask the owner before deleting any.
- Then `docs/IMPLEMENTATION.md` in priority order (D08 remainder, W02 editable shift
  context, W04 patient summary, W05).

**Gotchas**
- Tests could not see the crash: they mock navigation. Walk changed screens on the
  emulator before calling UI work done.
- `usePreventRemove` state is a native header prop (`disableBackButtonMenu`); toggling it
  near a navigation is enough to crash.
- Prettier run inside `apps/mobile` rewrites migration snapshots; run it from the root.

## 2026-09-25 — Owner confirmed the clinical-tools scope

**Agent:** claude-opus-5-5 via Claude Code
**Commits:** this entry's commit

**Changed**

- The owner confirmed in chat that they asked for the invariant 10 change (sourced,
  physician-reviewed clinical tools; AI and call workflows later). `CLAUDE.md`,
  `.cursor/rules/medos.mdc` and `.github/copilot-instructions.md` still carried the old
  "no clinical advice" rule and now point at invariant 10 instead. AGENTS.md unchanged.

**Verified**

- `npm run check` green (docs only).

**Not verified**

- Nothing on the phone. The previous entry's device checklist for 0.8.0 still stands.

**Open threads**

- Device session on `dist/MedOS-0.8.0.apk`, in the order of the previous entry: upgrade
  over the installed build, back/gesture on patient record and round, note save, capture
  → note/task, vitals, a backup (read whether the copy check says `bytes` or `size`).
- Measure the reminder upkeep that runs on every return to the foreground.
- Then `docs/IMPLEMENTATION.md` in priority order. C-items (clinical tools) are in scope,
  but each tool needs its own source, version, boundary tests and physician review before
  it is enabled — a formula from a chat is not a validated tool.

## 2026-09-25 — Review of the Codex commits since 41eba6c; 0.8.0

**Agent:** claude-opus-5-5 via Claude Code
**Commits:** `c4bbb3d`, `0b1bc92`, and this entry's commit

**Changed**

- Reviewed all 17 commits `f8913ce..a59d9ee` (GPT-6 via Codex, plus integrated
  "Antigravity" fixes): data layer, migrations 0010–0015, backup, reminders, autosave
  scope, date validation, edit gates. Invariants hold: no hard deletes, synchronous
  transactions, additive migrations with SQL defaults, backup format/crypto/import
  untouched, no personal data or keys in the diff.
- Four defects in Claude's own earlier M1/M2 work were found and fixed there, and are
  confirmed here: note-version equality used lossy search text (moving text between SOAP
  fields counted as "no change"); one shared reply buffer could carry consult A's answer
  into consult B; the round card's "last note" was pinned-first; the admission badge
  read "روز ۳ روز".
- Fixed: a capture whose patient was deleted looked patient-less in the inbox but filing
  failed with an English "Patient not found", and could never be filed without a patient.
  The card now says the patient was deleted; "Task" asks before dropping the link, "Note"
  asks which patient. The "filed" badge read backwards ("شد نوت" → "نوت شد").
- 0.8.0 / versionCode 11. Codex's APK of this code was 0.7.1/10 and overwrote the older
  `dist/MedOS-0.7.1.apk`; that file is now a copy of `a59d9ee` under the wrong label.
  `build-apk.js` now re-runs prebuild when app.json and build.gradle disagree, and refuses
  to build if they still do.

**Verified**

- `npm run check` before and after: 58/710 → 59 suites / 714 tests + 3 workflow tests.
  The new capture-card tests fail without the fix (3 of 4) and pass with it.
- `expo export --platform android` bundles (2469 modules, 6.5 MB Hermes bytecode).
- CI green on GitHub for every Codex commit checked (`gh run list`).
- `npm run apk` re-ran prebuild on its own (versions differed) and built
  `dist/MedOS-0.8.0.apk`: 52,777,473 bytes, SHA-256 `de10c03e…4df99dda`; aapt2 reports
  `com.shayan.medos` 0.8.0 / versionCode 11; signer SHA-256 `1119f776…7e0c`, the same
  release key as every earlier build, so it installs over the phone's copy.

**Not verified**

- Nothing on the phone (not connected). Everything since 0.6.0 is still device-untested.
- The reminder-upkeep cost below is an estimate from the code, not a measurement.

**Open threads**

- **Owner decision pending:** AGENTS.md invariant 10 now allows sourced clinical tools
  (C01–C05), attributed to the owner on 2026-09-23; `CLAUDE.md` still says "MedOS
  records, it does not advise". Do not build C-items, and do not edit either file,
  until the owner confirms which one is right.
- Device session on 0.8.0, in this order: upgrade over the installed build (migrations
  0004–0015), back/gesture on patient record and round (`usePreventRemove` is always on
  there), note save, capture → note/task, vitals, a backup — and read which evidence the
  backup screen reports: only `bytes` lets old backups be pruned; `size` means the folder
  grows without limit.
- Reminder upkeep reschedules every future follow-up, open task reminder and enabled
  occasion on every return to the foreground (two DB writes and one native call each,
  plus live-query refreshes). Measure on the phone; if it shows, list the OS's scheduled
  ids once and reconcile only rows that differ.

**Gotchas**

- Other agents push to `main` between Claude sessions. Compare `git log` with the last
  commit you made before building on anything.

## 2026-09-25 — Recover edit-screen reads without replacing loaded forms

**Agent:** GPT-6 via Codex
**Commits:** this entry's commit; base `d4acef2`

**Changed**

- Reproduced endless initial loading, false absence after a failed cached-empty
  read, and missing loaded-form warnings before changing `EditGate` (three red
  tests). It now requires error/retry inputs and supplies an explicit notice slot
  inside the existing form Screen, preserving the form instance and local input.
- Wired all 17 existing consumers. Labs handle panel/value failures separately;
  notes keep their draft gate; consult answers retain their loaded draft/conflict
  behavior while reporting refresh errors. Occasion/task/history screens use the
  same gate; historical rows remain visible on failed refresh. No dependency,
  schema change or additional screen wrapper. Updated AGENTS/architecture/D08.
- Corrected an obsolete credential-editor comment claiming biometric-protected
  ciphertext; the current notebook stores text and distinguishes legacy ciphertext.
  No credential behavior or security workflow changed.

**Verified**

- Root `npm run check`: 58 suites / 710 app tests + 3 workflow tests passed;
  typecheck and formatting passed. One test import-order warning was corrected
  afterward; focused lint and formatting passed on the final gate/test files.
- Added four gate behavior tests plus 18 primary-read error/retry cases across
  the actual screens (labs have two queries), and retained lab/encounter input
  through failure and retry. Existing note/task/occasion/consult tests still pass.
  These use migrated SQLite with substituted live-query/native UI contracts.
- `git diff --check` passed. Release APK built successfully; all 412 mobile
  build inputs were unchanged during the build. APK: 54,624,333 bytes, SHA-256
  `6300f3641f51f7ccef6009003d9b2b29cbe47fd4325e0693728e884ccd2e5802`.
  Android build tools verified its v2 signature, `com.shayan.medos`, version
  0.7.1/code 10, arm64-v8a and target SDK 36. Hosted CI remains to be checked
  against this entry's resulting commit after push.

**Not verified**

- No physical UI, keyboard/back/gesture, process-death, alarm-delivery or native
  restore acceptance. Read recovery is not autosave: several explicit-save forms
  still need durable drafts, exit recovery and stale-write handling.

**Open threads**

- Next D08: full shift-screen empty/progress claims and retry (Today card was
  fixed separately); failed status actions and auxiliary lookup/picker queries.
  Async suggestions in order/imaging forms still need failure handling.
- D05/D10: durable manual-form/raw-date drafts, media interruption and native
  exit/restore drills. W02/W03: editable optional shift context, accessible
  persistent ordering and native deadline/keyboard/alarm checks.
- Preserve W04–W10 patient summary, clinical/result loop, trash, rich text/media,
  people/knowledge, calendar and large-record timeline work; C01–C05 sourced
  physician-reviewed tools and later AI/call workflows remain in scope.

**Gotchas**

- Keep the same form component mounted on refresh failure. Render `readNotice`
  inside its Screen; do not replace the form with a separate error screen once
  loaded. Some specialized draft gates provide equivalent explicit feedback.
- Retry clears read errors only after a successful read; it must not copy fresh
  database values into in-progress form fields or reset draft conflict state.

## 2026-09-25 — Distinguish failed reads from an empty workload

**Agent:** GPT-6 via Codex
**Commits:** this entry's commit; base `ae7fc6f`

**Changed**

- `useLive` now exposes explicit retry, catches synchronous query failures,
  coalesces overlapping retries and ignores disposed results. Cached rows survive
  a refresh failure. Today, timeline and their shift/capture/task/consult/draft/
  occasion sections expose failed sources and retry instead of false zero counts,
  empty-work claims or endless initial loading. Timeline marks partial totals.
- Shift progress mounts per shift id; retry and round actions are outside the
  header navigation pressable. Unreliable progress cannot show a completion badge.
- Today inbox reads a three-row preview plus the actual matching total rather
  than counting a capped 50-row result. Failed patient assignment retains its
  picker; stale picker data and overlapping submissions are rejected.
- Read errors are short; redacted technical details open only on request.
  Updated architecture/D08/W05 ledger. No dependency, schema or unrelated module.

**Verified**

- Root `npm run check`: 57 suites / 686 app tests + 3 workflow tests passed,
  including typecheck, lint and formatting. Nineteen added tests cover hook
  lifecycle/retry, retained rows, unknown versus zero counts, partial timeline,
  shift failures, inbox overflow, assignment failure/retry and diagnostic redaction.
  Screen tests use real migrated SQLite queries but substitute the live-query
  hook and native widgets; separate hook tests exercise async subscription behavior.
- `git diff --check` passed; `npm run db:generate` reported no schema changes.
- APK build passed with all 411 recorded mobile input hashes unchanged; v2
  signature verified. `dist/MedOS-0.7.1.apk`: 54,622,897 bytes, SHA-256
  `343025bd4d51bfdecff46874d592f3f4325694759f4c27dd9458d71c7c4ba8b2`.
  Package `com.shayan.medos`, versionCode 10, arm64-v8a, target SDK 36.

**Not verified**

- `adb devices` has no connected phone. Native UI/layout, read-error recovery on
  device, back/gesture/process death, alarm delivery/reboot and interrupted or
  second-device restore are not established by these component tests.

**Open threads**

- Continue D05/D08/D10: remaining form drafts/edit gates and failed status actions,
  media interruption and native exit/restore drills. Do not call all recovery done.
  `EditGate` still has no read-error input; several forms can wait forever on an
  initial failed read. The full shift screen also needs reliable empty/progress
  claims and retries; the card fixed here does not fix that separate screen.
- W02/W03: editable optional shift context and persistent accessible ordering;
  native deadline/keyboard/alarm checks. W05: timeline filters and measured
  large-record retrieval/rendering still remain; this change only handles reads.
- Preserve W04–W10 patient summary, record/result loop, trash, rich text/media,
  people/knowledge and calendar scope, plus C01–C05 sourced physician-reviewed
  clinical tools and later AI/call workflows. Full product completion is unproven.

**Gotchas**

- `useLive` deliberately retains data across dependency changes. Key children
  by record id when previous-identity rows must never be shown under the new id.
- Counts and preview queries are independent live reads, not an atomic snapshot.
  An error invalidates a total; cached data is a reference, not proof of completeness.

## 2026-09-25 — Make occasion reminders recoverable without losing saved data

**Agent:** GPT-6 via Codex
**Commits:** this entry's commit; base `af477e8`

**Changed**

- Reproduced three failures before the fix: native work before a failed insert,
  replacement/cancellation before a failed update, and no saved occasion after a
  native scheduling exception. Migration 0015 adds SQL-default desired/applied
  revisions; occasion writes now commit before native work.
- Stable native ids, strict cancellation and per-occasion serialization allow
  retry after native/acknowledgement failure. Repair includes disabled/deleted rows
  and deleted doctors, retires legacy ids, checks restored content and runs at
  startup, foreground and restore without permission prompts. Doctor deletion and
  rename update reminder intent atomically; deletions are audited without names/text.
- Failed/unavailable alarms get a compact retry action. Save feedback distinguishes
  saved data from a failed alarm. The editor retains text on refresh/save failure,
  shows initial read errors and guards duplicate submits. Recurring Esfand 30 stays
  intact when editing in a non-leap year; reminder text uses the scheduled year.
- Updated architecture and D12 acceptance ledger. Removed obsolete best-effort
  occasion helpers. No dependency, background service or unrelated feature added.

**Verified**

- Root `npm run check`: 54 suites / 667 app tests + 3 workflow tests passed;
  typecheck, lint and formatting passed. SQL/native failure and overlapping
  postpone/disable/delete/doctor-delete cases, old-backup defaults, legacy ids,
  permission refusal, retry UI and retained editor text have regression coverage.
- `npm run db:generate`: no further changes; `git diff --check` passed.
- APK built successfully with all 408 recorded mobile input hashes unchanged;
  v2 signature verified. `dist/MedOS-0.7.1.apk`: 54,617,933 bytes, SHA-256
  `8326a411d697d6642d65802453d2de72797d18f72f96eed9d915b15c3f6b7f8f`.
  Package `com.shayan.medos`, versionCode 10, arm64-v8a, target SDK 36.

**Not verified**

- No connected phone (`adb devices` empty). Actual notification delivery/taps,
  permission/channel settings, reboot/force-stop, process death, interrupted native
  restore and second-device restore remain open. Native modules/UI are substituted
  in automated tests; successful scheduling does not prove delivery.

**Open threads**

- Continue D05/D08/D10: raw form drafts (including occasions), recovery/native exit,
  media interruption and restore drills. Occasion saves remain explicit; do not
  describe this reminder repair as full autosave acceptance.
  The Today `UpcomingOccasions` list still needs its own visible read-error handling.
- W02/W03: optional editable shift context, persistent accessible ordering and
  native deadline/keyboard/alarm checks. W05: timeline read errors and measured
  large-record retrieval/rendering.
- Preserve W04–W10 patient summary, record/result loop, trash, rich text/media,
  people/knowledge and calendar scope, plus C01–C05 sourced physician-reviewed tools
  and later AI/call workflows. Full product completion is not established.

**Gotchas**

- SQLite and Android cannot commit together. An old alarm may ring before repair;
  pending revision/id must survive until successful cancellation/acknowledgement.
- The form's post-save reminder read can fail after the save committed. Its error
  must not invite creating a duplicate by saying the original save failed.

Older entries (2026-09-20 to 2026-09-24): [`handoff-archive.md`](handoff-archive.md).
