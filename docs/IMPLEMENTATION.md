# Execution ledger

Current work and acceptance gates. Read with `AGENTS.md`, `roadmap.md` and the newest
`HANDOFF.md` entry. Historical implementation details belong in that handoff
and the linked validation reports, not in the current backlog.

The owner authorized edits, commits and pushes. At most two GPT-6.1 Sol
subagents with extra-high reasoning may help; the primary agent owns
integration and verification. A passing milestone does not complete the product.

## Product and decisions

- One physician's Android workspace, fully offline: quick capture and retrieval
  during rounds, outpatient care and follow-up. General medicine, no specialty
  assumption. Web/server/desktop remain later work; no signup, tenancy or telemetry.
- Persian RTL navigation and Jalali dates; English clinical fields and Latin
  clinical numbers. Patient identity is independent of encounters. Opening a
  messenger or result does not mean it was sent or reviewed.
- Preserve original media and reversible corrections/deletion. Raw input must
  recover before publication, including invalid dates/numbers. Keep meaningful
  note versions without automatic pruning and compatible encrypted backups.
  Autosave is not a second-device backup or proof that every keystroke is durable.
- Credentials are an organized notebook, not a separate vault. No additional
  lock or mandatory security ceremony.
- Admission duration uses elapsed time. An unknown hour is represented as the
  owner's 12:01 noon assumption with uncertainty visible. Medication-day
  semantics must not change implicitly.
- Sourced deterministic clinical tools require source/version, applicability,
  units, visible inputs, reference/boundary tests and physician review before
  enablement. No chat formula, inferred input or automatic clinical order.
- No framework rewrite without a measured limitation and migration plan. No
  speculative abstraction, duplicate record, native dependency or on-screen essay.

## Current checkpoint

0.11.77/code 93 adds migration 0035 for patient inbox pads and consultant selection on request drafts.
New inpatient intake opens the episode in the same transaction. An undated admission stays undated.
Clinical edits use existing history and workspace drafts. Native Android changes are under
`apps/mobile/modules/medos-android`. Keep the emulator and physical checks distinct.

0.11.76/code 92 updates URI decoding only. 0.11.75/code 91 added migration (0034) for age estimates
and lab range provenance. No archive format change. See the newest
[handoff](HANDOFF.md) for the tested Android build and remaining limits.
Opening an encounter resets active shift review. Rounds reuse the patient
snapshot. Ties at the latest sample time preserve all flagged results.
Backup key and setting failures offer retry.

[#51](https://github.com/CodeinScrubs/medos/pull/51) expanded the patient
timeline with source and encounter lineage. CI and CodeQL passed. Full
native timeline acceptance remains pending.

### Remaining work from [#21](https://github.com/CodeinScrubs/medos/issues/21)

- Active shifts follow the live encounter. The original slot and handoff persist.
  The snapshot is chart-wide. A visit checkmark does not track individual changes
  since review or constitute a structured handoff.
- [#52](https://github.com/CodeinScrubs/medos/pull/52) requires explicit
  decisions for outstanding work at discharge and rechecks the preview before
  writing. A change to a reviewed item requires a fresh choice. Ending an
  inpatient order does not reconcile home or discharge medication.
  See [result stages](validation-0.11.72.md).
- Automatic lab limits use birth date and sample date. Review manually entered
  limits and older drafts against the source report. New automatic ranges
  retain their origin through edits. Unmarked limits stay as recorded.
  New reported ages have a unit and observation date. Legacy estimates
  remain undated. No estimate substitutes for a birth date.
- Lab series use recorded contexts. Historical strict reference operators cannot
  be recovered from numeric endpoints. Review legacy limits against the report.
- The timeline includes vitals, orders, tasks, follow-ups, captures and
  media with source/recorded-time metadata. Shift handoff timestamps, transfer
  events and every historical result-stage transition remain open. Gestational
  and corrected ages, growth references and reversible audio editing need
  separate implementation and review.
- A physical QA upgrade and 40-chart round passed on code 91. A new admission also
  reset review while preserving the initial shift slot on device. Still verify
  provider loss, key access, interrupted writes and second-device recovery.
  Automatic backup checks run on launch and foreground return.

The private doctor/occasion recovery proposal is not integrated. Primary review
finds incomplete retained completed-screen identity/action handling; prove and
fix those before adoption. Other notebook recovery, visual rich text, selected
local coding-agent evidence, fuller outpatient/follow-up workflows and a
full-duration shift simulation remain implementation/acceptance work. Physical media,
providers, notifications/reboot/Doze/power, second-device recovery and physician
clinical review are additional gates. The phone is not the sole remaining work.

## Priority0: finish integrity and recovery

| ID | Contract | Current boundary and next work |
|---|---|---|
| D01 | Exact history | Note history retains SOAP boundaries, metadata, text and deterministic rapid-save ordering. Visual rich text needs a versioned codec and backward-compatible plain export/search. .56 adds permanent typed snapshots for ten clinical kinds and before/after access in the existing timeline; old rows start with a real baseline on first correction. Unknown/misowned bodies stay unverified. Complete new-source native/whole-archive acceptance separately. Do not prune history. |
| D02 | Atomic note/version/draft acknowledgment | .50 persists original Note/encounter basis, including null, and raw date/clock/revision. Legacy or conflicting recovered drafts require exact shown-row adoption before separate publication; scoped recovery selects the intended draft. Software conflict, audit rollback, lifecycle and old/current import checks pass. Bounded native adoption/publication, outpatient/date/voice recovery, pages and whole archives pass in validation-0.11.50. .49 version restore has bounded native evidence. Preserve original dataset/native parents; general interruption/power acceptance remains open. |
| D03 | Durable stopped voice publication | Existing record, draft-note and capture journals support verified-copy retry and atomic metadata acknowledgment. Active/pre-journal recording loss and physical recorder/audio behavior are separate gates. |
| D04 | Atomic quick capture filing | Software preserves selected context, same-operation retry and one destination. Copied photo batches have a journal. Picker/pre-journal interruption and provider-loss/native failures still need acceptance. |
| D05 | Recover every manual form | Existing clinical stores and the .51 idea/topic and .54 Order ports are retained. .55 adds specialty profile, prescription, place, extension and credential to the same engine. Strict raw codecs preserve partial fields/secret whitespace; full-basis comparison, feature mutation, receipt/retirement and audit are one transaction. Blank-drug partial lines and invalid expiry refuse publication without losing raw input; explicit credential replacement/clear removes legacy cipher/nonce. Live references, original dataset/focus and retained native parents remain required. See validation-0.11.55 for actual software/native/artifact boundaries. Broader interruption/physical acceptance remains open; this milestone does not prove every keystroke durable. Clinical forms must validate original ownership rather than use an unparented notebook port. Never copy the engine or reuse doctor drafts for unrelated entities. |
| D06 | Consult reply ownership | Software keeps replies with their original consultation and preserves failed input. Verify full native request/answer/follow-up workflow. |
| D07 | Numerical integrity | Blank differs from invalid; paired BP conflicts cannot be half-merged; observation time/context stay explicit. Glucose units are recorded, never guessed/converted, and charts separate units. Broader chart/device and clinical applicability review remain open. |
| D08 | Truthful failures and recoverable deletion | Covered screens retain input with retry; old dataset callbacks refuse writes. Patient/note/capture/task restore exists. .56 adds audited restore for labs, imaging, vitals, orders, consults, diagnoses and historical/inactive encounters, with original full-row basis and patient/episode ownership. .58 adds companion/follow-up restore, clinical-sequence recovery tokens and retained delete/status/result/postpone intent. Lab deletion and required clinical audit/history share the write transaction. Notebook trash and broader interruption/device acceptance remain. Never infer a deleted encounter's former active state. |
| D09 | Consistent rounds and active episode | New memberships validate live ownership, preserve reorder/handoff and use latest published clinical note independent of pins. .45 makes encounter readers consistent. Imported duplicate memberships/episodes are preserved; clinical duplicate resolution and broader native rounds acceptance remain open. |
| D10 | Compatible verified backup/restore | Format/KDF remain frozen; verified destination strength governs pruning. Restore excludes admitted writers/file jobs and preserves original ownership of old forms. Independent old/current restore exists in versioned reports. Critical swap/commit interruption, low disk, provider grants and second-device recovery remain open. |
| D11 | Recoverable follow-up/reminder intent | Database-first writes, stable ids/revisions, repair and failed-outcome retention are covered in software. .58 recovery preserves outcome/status/deadline and reports native repair separately; retained row checks protect clinical choices across live refresh. .71 records posted notifications and the missed-deadline boot boundary. .72 separates result milestones from closure and leaves the existing reminder intact until closure. The .74 A52s QA run exercised result follow-through and discharge. Physical restart/Doze remains a separate device check. |
| D12 | Jalali occasions and communication | Leap-day edits/raw recovery, scheduled occurrence-year text, database-first reminder revision/repair and explicit sent confirmation are implemented in software. Test real lifecycle/delivery separately. Do not transmit messages during development tests. |

Reproduce before changing. Each new persistence path needs migrated-SQLite
failure/race/context/replay tests. Test retained forms and delayed callbacks,
not just pure serialization. Keep raw invalid input separate from clinical truth.

## Priority1: finish everyday workflows

The .63 default diagnostic integrity slice is implemented and accepted within
its report's boundaries: content-free projection, known notices, bounded legacy
reads/share files and original screen-owned actions. A closed chooser is not
delivery. Selected clinical evidence and interrupted backup scratch cleanup are
separate work; neither is proved by the technical report reader.

The owner's2026-10-11 pasted request adds local patient/settings/use history for
coding agents across weeks. Define a versioned,
bounded local event/evidence contract alongside existing clinical history, then
an explicit selected clinical export with app/source/dataset lineage, retention
and missing-segment/completeness boundaries and an independent reader. Ordinary
diagnostics cannot carry clinical bodies, credentials or colleague ratings;
AGENTS.md now records the separate owner-controlled export exception. No
automatic upload, duplicate chart or second navigation dashboard. This is
pending implementation, not something the current100-error log already does.

.62 closes place/extension deletion recovery and original device/star choices;
remaining notebook kinds require their own parent/private-field contracts.
Doctor's other communication and star callbacks still need retained-choice
review; the shared map repair does not certify them. Doctor/occasion delete and
trash recovery remain an unintegrated proposal with blocking primary-review
findings. The explicit empty-place extensions filter was repaired in .63;
it is no longer an open API item.

| ID | Deliverable | Remaining acceptance or implementation |
|---|---|---|
| W01 | Inbox and tasks | Full matching totals/search/load-more, patient/global tasks, recovery, reopen/restore and explicit filing exist. Accept large-list/device navigation and broad search. |
| W02 | Shift and rounds | History, explicit persistent ordering, handoff and separate reviewed status exist. Preserve accessible ordering alternatives and wrong-patient protection. Add optional ward/place/supervisor context without slowing quick start. Accept full native rounds. |
| W03 | Due work | Explicit priority/urgency ranks and raw date/clock validation exist. Validate native software IME, alarm lifecycle and all editor exits. |
| W04 | Patient deck | Existing first-tab episode and bedside snapshot lead with identity/location/impressions/allergies, timed observations/labs, running orders and open work. Physician review and measured40-patient shift acceptance remain. Do not add a dashboard maze. |
| W05 | Clinical history | Separate encounters, timeline filters/bounded previews/keyset pages and direct record access exist. .56 adds bounded correction history and seven clinical restore kinds. Accept new-source native pagination/every kind/pressure; note and clinical history retain separate codecs. |
| W06 | Follow-up loop | .72 records receipt, review, performed action or an explicit no-action decision, then separate closure. In-progress results remain available at discharge, under their existing follow-up schedule. One explicit correction can step back. Physical verification remains. |
| W07 | Trash and correction | .56 extends original-context restore to seven clinical kinds; .58 adds companions/follow-ups and protects identical same-ms cycles. Remaining notebook tombstones need appropriate recovery; places/extensions now have original-choice recovery and handled device rejections (.62, native .63). Native contact/follow-up recovery, denied notification permission, retry and cold persistence pass in .58; actual alarm delivery remains separate. Parent restore must not revive separately deleted children. Stale/alive/cross-patient/conflicting records refuse acknowledgment. Any explicit cross-patient move needs visible destination identity and undo. |
| W08 | Notes and media | Add visual headings/bold/lists/checklists with codec/history/export compatibility. .46 bounded card/highlight/voice retrieval has native pagination/filter/full-document witnesses; measured performance and broad shift acceptance remain. Keep original images and reversible crop/highlight/type/annotation, documents/PDF/video and external file import; accept native image/export/retry and capture interruptions. |
| W09 | People, places and knowledge | Features exist for specialties/referrals/private ratings/social notes, teaching/teacher, specialty careers, personal prescriptions, extensions and ideas. .51 connects idea/topic raw recovery and exposes area-read rejection/retry; .55 connects the remaining notebook forms. Topic/reference checks and merged search commit with publication. Extension creation/editing rejects missing/deleted parents inside its transaction; a failing child index rolls back a place rename. Place/extension recovery is accepted within .63's native boundaries; complete broader edit/search and explicit parent-change workflows. Bounded recovery checks do not finish every native workflow. |
| W10 | Calendar and communication | Accept Jalali/leap/time changes, reminders, occasion preparation and explicit actual sending history. No silent delivery claim or development transmission. |

## Priority2: validated clinical tools and future AI

| ID | Deliverable | Gate |
|---|---|---|
| C01 | Reliable context | Structured allergies/home medications, explicit unknown/none/not-entered, times/source, age reference and applicability. Preserve legacy free text; never guess structure. |
| C02 | Versioned clinical library | Common complaints, conditions, precautions, screening, algorithms and score catalogue. Source/version/population/exclusions/units/freshness/input contract, reference examples and boundaries for each tool. Review actual primary sources, not reviewer ratings or AI claims. |
| C03 | Physician-reviewed calculations | Actual inputs/missing/stale values/source/limits visible; confirmed immutable input/output/version snapshot. Clinical review before enablement. |
| C04 | Personal AI | Persian/English transcription, semantic retrieval, knowledge organization and progress/discharge drafts with provenance. Benchmark phone/local-server choices later; explicit configured permission for any cloud data flow. Outputs remain drafts. |
| C05 | Calls | Existing post-call/user-selected-file/folder/share import retains bytes/context with durable same-operation retry and confirmed cancel. Real external recorder/grant behavior, interruption/low-space and content duplicate detection remain. No built-in recording workaround without verified Android feasibility. |

WHO SMART is an engineering reference, not MedOS clinical validation:
[WHO SMART](https://smart.who.int/). Verify each enabled tool's actual sources.

## Priority3: performance and delivery evidence

- The shared Input's visible Field label is not automatically bound to its
  TextInput accessibility label; current native snapshots show value-only input
  metadata. Forward the label while preserving explicit overrides, then inspect
  actual native metadata. This is not a completed TalkBack interaction test.
- Long single-command .55 ASCII injection failures have native stale-drop evidence.
  The original short mismatch is still unexplained; diagnose it before accepting
  input under pressure. Capture IME readiness/event-time/native ordering and host versus
  target load separately; idle retries and process survival do not establish cause.
- Reproduce the older .33 focus/pressure ANR with event-time scheduling/stack
  evidence; the recovered matching late stack does not establish its cause.
- Measure restore/key-derivation phases and target-device cost; .50 synthetic
  cleanup takes about465 observer-inclusive seconds. Retain frozen parameters,
  normalization schemes, golden keys and independent compatibility. Native
  keyboard-controller modal soft exceptions and audio dead-handler warnings
  remain diagnostic/acceptance work; retained processes do not prove harmlessness.
- .59 accepts actual mounted camera-grant return and the system exact-alarm
  switch, including two observed occasion-request windows changing from one hour
  to zero. Actual delivery and OEM/Doze/reboot behavior remain separate.
- .60 accepts handled lock/settings failures in software and bounded actual
  no-credential/enrolled/cold behavior on frozen installed QA bytes. Its full
  check, source CI and both inspected APKs pass. Physical authentication and
  broader native failure/lifecycle cases remain separate.
- Measure cold start, patient open/search,40-patient scrolling, capture, writes
  and backup. Exercise a complete long synthetic shift and record actual timings.
  Fast Jest or a build does not establish interactive performance.
- Check native timeline pagination/every kind, long notes, large font, RTL,
  dark mode, software IME and edge-to-edge/three-button navigation.
- Exercise denied permissions, low space, process death/restart, clock/timezone
  changes, upgrades, missing/corrupt media, provider grant loss and restores.
  Preserve originals; orphan inventory is read-only until deletion is authorized.
- When software/native gates are complete, build/inspect the owner arm64 artifact.
  Verify package/version/code/ABI/certificate/essential JNI and record actual hashes.
  Keep x86_64 QA artifacts private; never put one in `dist/`.
- Physical phone: camera, audio/audible playback, recorder/grants, notifications,
  Doze/reboot/power interruption, chosen backup provider and second-device recovery.
  Hardware absence is an open gate, not a reason to stop independent software work.
- Keep source checks, exact-source hosted CI, bundle/APK inspection, emulator,
  physical-device acceptance and physician clinical review separate. The phone
  is not currently the sole remaining work. Do not claim a crash-free final app.

## Handoff discipline

Each change leaves a focused commit with rationale and Agent trailer, appropriate
regression evidence and a newest handoff with exact **Open threads** heading.
Update current status here; do not append another chronological version history.
Record evidence/limitations in the matching validation report. Historical claims
remain in [HANDOFF.md](HANDOFF.md) and reports; correct them only if they were wrong.
The [external claim check](external-review-2026-09-24.md) does not authorize a
framework rewrite or multi-user/HIS scope. Tables/screens alone do not complete
a milestone. The primary agent owns integration and verification.
