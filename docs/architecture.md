# Architecture decisions

Why the code looks the way it does. Each entry records the alternative that was
rejected, so a future revisit starts from the reasoning rather than from scratch.

---

## Owned settings actions and optional lock failures (0.11.60)

SettingsScreen captures its dataset generation once. Native confirmation and
subsequent setting/audit work keep the existing withDatasetWrite admission
through awaits; restore cannot replace that dataset halfway through. Retained
old callbacks never obtain a new token. Lock taps are single-flight, cancellation
is quiet, and UI feedback belongs only to the mounted focused screen. Stale
settings ask for reopening rather than claiming there is a clinical draft.

The global optional LockGate handles native enrollment/authentication rejection,
retains its cover and exposes the existing retry button. Unmounted native work
cannot open a prompt or publish UI; late errors use the redacted local logger.
Typed settings expose live-query error/retry. LockGate withholds stale settings
and native prompts on a failed initial/refresh read, showing the existing retry
notice without unmounting the clinical content. No new framework, feature,
mandatory security flow or persistence format.

Explicit lock removal also reads actual device enrollment. A phone whose
screen credential disappeared cannot satisfy authentication; when the OS
reports NONE, explicit removal writes/audits off without opening that impossible
prompt. Enrolled phones still authenticate. Read/write/audit failures propagate
through the same owned action; an API error is never treated as no enrollment.

## Current native permission state (0.11.59)

PermissionsCard reads notification/camera/microphone grants again when Android
returns the app to the foreground. A monotonic read token and mounted check
prevent older results or rejections replacing a newer snapshot. Failed reads
withhold old grant badges and use the existing error/retry notice. Native
permission/settings actions are single-flight; retained unfocused/unmounted
handlers refuse work and delayed failures do not show over a different route.

A stored backup folder means selected, not verified provider access. Notification
permission does not prove exact-alarm access or delivery. The card keeps the
existing system-settings link and explains delay without promising an exact
arrival or claiming it has queried special access. No database mutation,
shared permission framework, route or new native dependency is required.

## Remaining notebook forms reuse raw recovery (0.11.55)

Specialty profiles, personal prescription templates, places, extensions and
credentials now use the existing workspace-form lifecycle. They have strict
feature-owned version1 codecs and synchronous publishers; no new SQL table,
route, dependency or permission. Editable specialty/place selections are fields
of a notebook document, unlike Kardex's immutable clinical parent key.

Raw acknowledgment retains exact text, separators, incomplete dates/coordinates
and prescription lines without publishing a record. Prescription lines carry
stable editor keys, removed from the published format. A line with other text
but no drug must be completed or explicitly removed; Save cannot silently drop
it. An imported invalid personal-fit rating stays recoverable and correctable,
but cannot publish until the owner chooses a valid rating or clears it.
Place digit normalization and map-coordinate derivation happen only on Save.

Publication compares the complete original record, including secret/legacy
payload, usage metadata and unchanged timestamps, and commits the feature
write/search index, raw receipt and required audits together. Place renaming
also rebuilds child extension indexes in that transaction. The existing live
place requirement remains; a deleted parent does not become an implicit move.
An unchanged archived specialty can remain in a historical profile/template;
a newly selected missing or archived reference refuses publication.

Credentials remain an ordinary organized notebook. Blank replacement input
preserves the current password and legacy bytes. Explicit replacement/removal
clears the legacy ciphertext/nonce as well, so an old secret cannot reappear as
sealed after removal. Password whitespace is never normalized. Previews and
comparison descriptions never echo secrets; the raw document remains inside
the existing local database/encrypted backup contract. An unchanged expiry
preserves its exact stored time; invalid visible text cannot publish a cached
valid date. No extra unlock or strength lecture is added.

Every screen keeps one original AutosaveScope/removal guard, native parents,
route, dataset generation and publication focus. Display labels retain only
original-dataset reads; a child first mounted after replacement cannot seed
itself with a replacement specialty/place name. Recovery links use three-row
pages inside existing lists, projecting only an allowlisted descriptive field.

**Rejected: five copied draft engines, autosaving invalid input directly into
published records, silently dropping a partial prescription line, and normalizing
passwords or phone/coordinate input while typing.** Raw drafts and id-only audits
are not permanent clinical correction history. Validation boundaries and the
remaining product/device gates are in validation-0.11.55 and IMPLEMENTATION.

---

## Raw Kardex recovery with explicit clinical ownership (0.11.54)

The shared lifecycle now accepts an immutable feature-owned parent key; its
unparented idea/topic codecs and persisted scope keys stay unchanged. Kardex
uses a canonical JSON tuple `[patientId, encounterId]`, retaining explicit null,
imported empty episode keys and literal `new` keys distinctly. This extends the
parent-aware contract explicitly; it does not treat clinical forms as notebooks.
The existing raw table already has the parent column and an open-scope uniqueness
index. Adding the TypeScript `order` kind changes no SQL schema or archive format.

One watched query resolves the original active episode or selected draft before
editing. A draft selected from an older episode retains that episode; the default
new form resumes only its current scope. Patient-scoped recovery links remain in
the existing Kardex, with three short rows and older/newer pages. Read-only pager
state resets across patient/notebook or dataset changes; editing input never
remounts to accomplish that reset. A short Jalali episode label makes the intended
association visible without exposing technical identifiers.

The strict feature codec retains exact partial names, doses, notes and visible
invalid date text, independently of an Order. An unknown start stays null, and an
unchanged known timestamp retains seconds/milliseconds. One original AutosaveScope
flushes on background, Close and route removal. Partial input cannot publish an
order. Explicit Save validates it and compares the complete original Order basis
and draft revision, then uses the existing synchronous domain writes to publish,
retire the draft and record acknowledgment/audit atomically. A failed audit rolls
everything back. Explicit conflict comparison/adoption updates only the raw draft;
a separate Save is still necessary. Clinical publication checks live patient and
original episode ownership, including recovered historical contexts.

Original route, selected draft, dataset and navigation ownership remain fixed.
Read failures retain loaded input. Suggestions are optional history and cannot
overwrite a newer edit, confirmation, publication or old dataset. Completed late
publication does not close another route. Future raw documents remain copyable.
This is recoverable draft persistence, not permanent clinical correction history
or a guarantee that a keystroke survives before acknowledgment.

**Rejected: copying another clinical draft engine, resolving an episode again at
Save, converting invalid raw dates into the last valid value, or adding a separate
recovery route.** Five other manual forms and order history/trash remain separate
gates. Validation and native/artifact boundaries are in validation-0.11.54.

---

## A new Kardex form owns its original active episode (0.11.52)

One watched SQLite read captures the live patient and active encounter before
the new form becomes editable. No active encounter means an explicit null;
the latest historical encounter is not substituted. The mounted form retains
that snapshot through later admissions and passes it with its original dataset
generation into `createOrder`. Its synchronous transaction verifies the patient
and original live encounter belong together before insertion. A discharged but
still-live original encounter remains an explicit historical association.
Immediate non-editor callers retain the existing transactional active lookup.

The allergy banner may refresh with a correction in the same dataset. Only its
last successfully owned display text is retained across restore; replacement
patient data cannot appear beside old typed order fields. Publication remains
locked for stale/read-failed/route-changed contexts, without remounting the
native form parents. Unknown start times remain unknown.

**Rejected: resolving the newest admission at Save, silently replacing null,
or freezing allergies against ordinary same-dataset corrections.** This fixes
association/display boundaries only. It does not implement raw Kardex recovery,
permanent order history or order-trash restoration. Those remain separate gates
in IMPLEMENTATION; evidence is in validation-0.11.52.

---

## Shared raw recovery for workspace forms (0.11.51)

Idea and teaching-topic forms pilot one bounded lifecycle in
`features/workspace-forms/`. Features own strict raw-field codecs, their display
descriptions and synchronous publishers. Shared code owns loading, draft CAS,
publication receipts, removal/background flush and explicit conflict recovery.
The existing routes and fields remain; three recovery links with replaceable
cursor pages live in each existing list. Destructive draft controls follow the
writing controls rather than appearing above them.

Migration0029 adds `workspace_form_drafts`. Kind and a JSON tuple of parent/
record ids identify the one open scope, including a distinct new-record null.
No foreign key can erase raw input when its published target disappears. Raw
documents contain their version, exact input, original context and a complete
canonical published basis; date milliseconds and whitespace are preserved.
Revision is an SQL-defaulted concurrency receipt, not permanent edit history.
Strict parsing refuses unsupported/foreign documents without rewriting them;
their original body remains readable/copyable and survives archive restore.
Old archives without the new table still restore. The frozen backup/KDF format
is unchanged.

Each mounted form retains its original route, selected draft id, seed,
AutosaveScope and dataset generation. A selected retired draft never opens a
different draft or blank form. Refresh/route/record errors retain typed input
and lock publication. Raw autosave preserves an incomplete date, empty title
and separators without publishing. Background/Back flush raw input; only the
explicit normal Save validates and publishes. Topic date validation uses the
visible raw date, preserves unchanged seconds/milliseconds and checks live
teacher/specialty references in the publication transaction. An edit may retain
its original archived teacher/specialty link; a newly selected archived or
missing reference is refused. The form reads only its selected historical
references separately, labels archived names and keeps them out of picker
choices. Search rebuilds from the merged record with the same transactional
related reads, preserving historical names when the link is retained.

Publication compares the exact draft revision and complete current record,
then publishes, soft-retires the draft, stores its receipt and writes an id-only
audit in one synchronous transaction. Receipt replay returns the same live
destination without creating another record. Overflow, malformed receipts,
deleted targets and failed audit writes refuse the operation atomically.
Conflict review reads all shown rows together. Loading or keeping local input
requires an exact comparison and an explicit confirmation; keeping it only
rebases the raw draft. A separate Save publishes. Confirmation ownership is
consumed once and bound to the original focus/route/read state/dataset. The
shared hook releases its action/removal guard before requesting route closure,
checks focus after acknowledgments, and retains native screen/header parents.

**Rejected: copying eight separate draft engines, replacing existing clinical
draft stores, or treating a raw save as final publication.** This pilot supports
only idea/topic forms with `parentId=null`. Adding another workspace form needs
its own codec, query, publisher, descriptions and lifecycle/database/native
tests. Do not plug Kardex or other clinical forms into this null-parent model:
they must preserve the original patient/encounter, including outpatient null,
and validate all clinical ownership before publication. Existing clinical
stores and meaningful note history are separate contracts. Tests, native
witnesses and remaining gates are recorded in validation-0.11.51 and
IMPLEMENTATION; this abstraction is not a claim that all manual forms recover.

---

## Today previews do not bury unfinished work (0.11.50)

An actual synthetic shift showed 40 scheduled patient tasks above unfinished
notes. Recovery now follows the summary tiles with three previews and an
in-place action for its existing 20-card pages. Collapsing an older page returns
to the newest preview. Due work shows ten rows, its whole matching count and a
link to the existing task list's due scope.
The row/count/full-list queries share one predicate: scheduled work through
day end for live patients, excluding global, undated and deleted-parent work.
The shared task ordering respects explicit priority before deadline.

The existing list retains search, status and loading more; choosing global/all
explicitly clears the due scope. A changed filter remounts only its read result,
so old checkboxes never appear under a new scope. Same-scope refresh failures
retain readable rows, show retry and withhold unreliable totals. The screen,
native header and controls remain mounted. No additional route or dependency.

**Rejected: unbounded home previews and a full-list link with a different
filter.** The former hides recovery during a busy shift; the latter makes the
count and destination disagree. This is a bounded presentation change, not a
claim that every shift workflow or native performance gate is complete.

---

## Unfinished recovery includes acknowledged voice (0.11.50)

`openNoteDraftsQuery` counts live canonical voice metadata under the exact
draft/patient, alongside legacy voice JSON. It filters meaningful text/voice
before its result limit; recent empty recorder rows cannot hide older work.
Its SQL tree includes `attachments`, so metadata acknowledgment/deletion also
refreshes the live result. Deleted/foreign parent metadata is not counted.
The existing recovery card displays saved voice or a title when no narrative
preview exists, and retains its exact draft ID. Whitespace-only body/sections
do not hide meaningful SOAP fields; original stored body text is unchanged.
Recovery previews three rows by default; expanded pages read21 and display20,
with a stable updated-time/ID cursor. Controls remain in the existing section;
retiring the cursor row does not break the next page. An empty older page keeps
its way back. Only the read page remounts, never Today or its native header;
read errors retain their notice and disable pagination. The visible row count
is not presented as a complete total.

**Rejected: filtering only legacy JSON after LIMIT.** New stopped voices belong
to canonical attachment rows and would be invisible to that filter. No new
route, schema, dependency or clinically inferred content is required. Metadata
visibility is not proof of playable audio or active-recorder durability.

---

## A recovered note retains its original basis (0.11.50)

Migration0028 adds three columns to `note_drafts`: nullable versioned `origin`,
nullable `raw_date` and SQL-defaulted `revision=0`. The origin contains the
original patient/note, encounter (including an explicit null), and the complete
published Note basis with sorted keys and exact timestamp milliseconds. A new
editor captures its encounter before typing; a recovered draft never derives a
new origin from the currently opened chart. Known closed encounters retain their
historical association. Missing, deleted or foreign encounters refuse publication.

Raw date/clock text survives incomplete or invalid editing. Publication validates
that persisted text rather than silently using the previous parsed timestamp.
Unchanged visible date/clock retains the timestamp's original seconds and
milliseconds. A malformed imported raw shape remains visible and invalid instead
of crashing the date widget. Ordinary whole-draft writes compare the acknowledged
revision; publication and discard compare it again. Soft discard and its id-only
audit commit together. Raw revisions are concurrency receipts, not permanent
clinical history.

Legacy drafts have no invented origin after upgrade or old-backup import. They
remain readable and require explicit comparison before editing/publication. The
failure-only comparison shows the current published fields, exact persisted raw
draft and the destination encounter; local input remains in the mounted form.
Keeping local input compares every shown draft/Note/encounter row, updates only
the raw draft origin/fields/revision and records an id-only audit atomically.
It never publishes the chart. A later separate Save performs clinical publication.
Changed shown rows, cancellation, replacement, route/focus loss, unmount and
repeated confirmations refuse late adoption. Corrupt/future origins are not
guessed; text remains available for copying.

Multiple writing intents can retain different draft IDs for one patient/note.
Unfinished-note cards now carry the selected ID, and reads validate that ID's
patient/note scope. Missing or foreign selections do not fall back to a different
draft. The first seed and native screen/header parent survive later retirement;
route reuse does not remount away the original input. Shared stopped-voice
ownership and the one AutosaveScope remain unchanged.

**Rejected: rebasing on reopen, timestamp-only equality, guessed invalid dates,
and one generic latest-draft route for every recovery card.** These can replace a
newer correction, attach an outpatient note to a later admission or hide the
chosen draft. No dependency, permission, new page or backup-format change is
needed. Old/current import, migrated SQLite and mounted-component checks cover
the software contract; native/power/phone evidence remains separate.

---

## Note editing and history belong to one chart (0.11.49)

The single-note and version readers require the route's patient ID and join the
live patient; version rows also match that patient themselves. An ID alone must
not seed another chart's editor or expose its history. Joined tables remain
observable by `useLive`. Tombstoned records and their history stay in storage.

The editor keeps its original patient/note/type and AutosaveScope across route
reuse. Loaded input remains mounted through deletion, read failure, replacement
and concurrent record changes. Publication carries that loaded Note as an exact
transactional basis, including fields whose timestamp did not change. A conflict
retains the raw draft. This basis protects the mounted editor; it is not a
persisted origin snapshot for an older recovered draft. New-note encounter
ownership still needs an explicit persisted original context, including null.

Version restoration requires the shown NoteVersion, current Note and original
dataset token. The synchronous transaction validates both complete rows and
their live patient/encounter, restores fields/search, retires only that patient's
obsolete draft, appends history and writes an id-only audit. Failure rolls back
all of them. The history screen owns one confirmation attempt; unmount, route
reuse, read failure, focus loss, cancellation and replacement invalidate it.
Repeated confirmation cannot publish twice or release another in-flight attempt.

Success returns to the patient workspace using `dismissTo`, rather than revealing
the underlying editor's retained pre-restore input as though it were current.
Late acknowledgment cannot dismiss another focused page. Header parents and the
existing always-on removal guard remain mounted while editors close.

**Rejected: keyed editor remounts, ID-only restore and timestamp-only equality.**
They can lose the sole mounted input or let an old confirmation alter a restored
same-ID record. No route, dependency, schema or backup-format change is needed
for this correction. Native .49 acceptance and broader recovery remain separate
from the source checks; .48 evidence is recorded in `validation-0.11.48.md`.

---

## Delayed removal belongs to its original navigator (0.11.48)

`useSaveBeforeLeave` remains enabled throughout a route's life. Each removal
attempt owns one intent token and the originating navigator key, active index
and ordered route keys. A delayed flush or old-dataset confirmation may dispatch
only while that snapshot and the mounted owner remain valid. A focused owner
must also remain focused. Errors from superseded attempts do not open dialogs
over a newer route. Dismissal and completion release only their own token.

The installed Expo Router's StackRouter ignores a `GO_BACK` source when its
target is absent; redispatching a system Back after a notification pushes another
screen can therefore pop that new screen. The test uses the actual bundled
router to demonstrate this distinction from a targeted header POP.

**Rejected: unconditional focus-only checks or changing the removal guard.**
Stack cleanup/reset may legitimately remove an already-background editor. An
unchanged originating stack still permits this operation. Keeping the native
guard permanently mounted avoids the known header/removal crash; snapshots and
intent tokens add no new route, confirmation on the normal path or data write.
Native interruption/notification behavior remains an acceptance gate.

Place renames and extension creation/editing also read their live parents and
search basis inside their own synchronous write transaction. Deleted/missing
parents cannot accept invisible new children. A failed child-index write rolls
back the parent rename. Undefined patch fields are omitted consistently with
Drizzle's SQL update; explicit null clears remain real changes. Rebuilt search
uses those defined changes merged with the live row. This is not raw-form
recovery, conflict resolution or an explicit recovery/move from a deleted place;
those remain separate work.

---

## Bounded note cards are projections, not editable documents (0.11.46)

The patient notes tab reads one40-card keyset page plus a sentinel. Its ordering
retains pins first, then clinical note time, with an ascending ID tie-break.
Filtering happens before the page bound; a separate grouped type read exposes
types in older pages. Page/filter transitions replace the read subtree, keeping
the patient's scroll host, native header and original AutosaveScope mounted.
This prevents retained `useLive` data from posing as a different page/filter.

SQLite returns bounded title/specialty/preview fields, never the full body,
SOAP fields, search text or note-version history to this list. Voice reads
aggregate counts for only the visible IDs; their failure/retry remains independent
of the text read. The overview reads at most eight short pinned/event highlights.
A card opens the actual note by ID; previews are never editor state, restore
snapshots or search/export replacements. Full text and history remain untouched.

Read failure is not successful absence. Existing cards survive a failed refresh,
voice counts are withheld when their read fails, and the first-note admission
template requires confirmed unfiltered absence and a successful type read.
Older-page navigation is disabled during primary read failure; returning to a
newer page remains possible. Current pins can change while browsing; this is a
live cursor view, not a frozen historical snapshot.

**Rejected: increasing the visible limit on every tap or fetching all bodies and
clipping them in React.** Both grow transfer/render costs with chart length.
No extra route, native dependency, schema or clinical-data rewrite is needed.
The software bound is not a measured phone latency claim.

Backup/restore progress reporting also gates UI updates by phase and whole
percent, with fresh state per operation. The underlying KDF, callbacks, archive
format and final completion acknowledgment remain unchanged. Reducing submitted
display updates does not alone explain or close a native scheduling delay/ANR.

---

## Keep the existing Expo SDK 57 / React Native application

Android installation is the current locked target; web remains later work. No
measured requirement currently justifies replacing the working implementation.
A rewrite would have to reproduce migrations, forever-compatible backups, media
recovery and native behavior. Flutter remains a candidate if a prototype demonstrates
a concrete advantage and a migration plan preserves existing data and evidence.
This is a cost/evidence decision, not proof of universal framework superiority.
Future web clients still need their own platform, persistence and sync adapters;
neither framework guarantees reuse of the Android data layer unchanged.

Android-only was chosen by the owner, which removes the usual cross-platform tax: no
Apple Developer account, no 7-day sideload expiry, and direct SMS access stays available
if it is ever wanted.

---

## Layers, enforced by the linter

```
lib  <  theme, db, platform  <  components  <  features  <  app
```

| Layer | Holds | May not import |
|---|---|---|
| `lib/` | Persian text, Jalali dates, numbers, crypto — pure TypeScript | React, device APIs, the database, any other layer |
| `theme/` | design tokens | anything above it |
| `db/` | schema, connection, typed settings, audit, live queries, startup | UI, platform, features |
| `platform/` | stored media, notifications, error log | database, UI, features |
| `components/` | UI primitives and generic widgets | database, features |
| `features/<name>/` | one module: screens, `queries.ts`, `logic.ts`, `labels.ts`, `settings.ts` | routes |
| `app/` | expo-router routes, each re-exporting one screen | — |

Two further rules: screens never import the database client (SQL lives in `queries.ts`),
and colour literals are an error outside `theme/`.

The rules live in `apps/mobile/eslint.config.js` as `no-restricted-imports` patterns, so a
wrong-way import fails `npm run check` instead of relying on review. The payoff is concrete:
pure text/number/date rules and schema definitions can be reused by a later client.
This does not make the entire `lib/` directory platform-independent: `lib/ids.ts`
uses Expo Crypto, and the backup crypto implementation has native bindings. A web
dashboard or independent backup tool needs the corresponding runtime adapters,
preserving ids, archive semantics and cryptographic vectors. Layer boundaries do
not prove portability or justify copying the Android database client unchanged.

**Rejected: extracting `packages/core` now.** It would add a build step and a second
TypeScript project for a consumer that does not exist yet. The lint rules keep the
boundary clean at no cost; moving the folder later is mechanical.

Icon imports also have a measured packaging boundary: import the family directly
(`@expo/vector-icons/Ionicons`) rather than the package barrel. The installed barrel
re-exports every family, bringing unrelated fonts and glyph maps into the Android export.
Changing the 42 Ionicons imports removed 18 fonts and 54 Metro modules on 2026-09-23:
font assets fell from 5,043,384 to 1,356,268 bytes, and Hermes bytecode from 6,697,101 to
6,366,270 bytes. These are uncompressed export measurements, not APK size or startup
timings. The same Ionicons implementation/font remains; the router's Material Symbols
font and configured Persian fonts remain untouched. ESLint blocks barrel imports.

---

## Vitals correction boundaries (0.11.15)

Observation mutations read liveness, encounter ownership and the current reading
inside the same synchronous SQLite transaction as the write. An explicit live
historical encounter or null remains valid; implicit encounter selection happens
in that transaction. Soft-deleted patients/encounters cannot accept late readings.
Merge validation uses the current row so overlapping clears cannot leave an empty
measurement. Repeated deletion and empty patches do not create false audit entries.

The inline editor sends only locally changed fields and carries its original
reading as the comparison basis. Unrelated corrections can coexist. A changed
patched field, either side of a patched blood-pressure pair, measured time or
encounter rejects publication and keeps local input on screen. Blood-pressure
halves are compared together to avoid constructing a reading from two revisions.
Exact untouched note text is preserved. Latest-input refs and a synchronous submit
guard cover input/Save in one event turn and repeated Save before React renders.

**Rejected: rewriting every field or using only updatedAt as a conflict token.**
The former overwrites independent corrections; the latter unnecessarily rejects
edits to unrelated fields and does not express which observation context changed.
These guards do not implement persistent raw drafts, permanent observation version
history, a dataset epoch or ordinary-write-versus-restore exclusion. Native behavior
and physical-device durability remain separate acceptance gates.

---

## SQLite + Drizzle, local-first

`expo-sqlite` with `enableChangeListener`, wrapped by Drizzle ORM. Screens read through
`useLive` (`src/db/use-live.ts`): a write anywhere re-renders every screen observing that
table, with no cache invalidation layer to get wrong.

`useLive` replaces drizzle's `useLiveQuery`, which only watches the `FROM` table (a query
joining `patients` never refreshed when a patient was deleted), re-runs on every row event
(a restore inserting thousands of rows would re-query every mounted screen thousands of
times), and starts with `[]`, indistinguishable from "no rows". `useLive` watches FROM plus
every join (`tablesOf`, which has its own test because it reads drizzle internals),
coalesces bursts, and reports `undefined` until the first result.

Read failure is distinct from an empty result. `useLive` retains the last loaded
rows and reports the error; its stable `retry()` callback re-runs the read without
requiring a database mutation or navigation. Overlapping requests are coalesced,
late results from a disposed subscription are ignored, and synchronous thenable
failures become read errors too. Rows intentionally survive dependency changes;
identity-sensitive children such as the shift progress card must be keyed by id.

The patient overview applies this contract to admission, follow-ups, contacts,
important notes, diagnoses and consults (0.11.28). Loading/failed reads do not
claim zero, absence or completion; retry leaves loaded rows and typed input in
place. The admission-duration display uses the shared live clock.

`patientCurrentOrdersQuery` selects the current encounter and its standing/episode
orders in one SQLite statement, reusing `currentEncounterQuery`'s ordering and
deleted-episode rule. A real encounter join makes episode changes observable by
`useLive`; an unobserved scalar subquery alone would miss that event. Explicit
historical-episode queries keep `patientOrdersQuery`. No write/schema or episode
selection semantics change, and no general repository layer is introduced.

**Rejected: resolving an encounter in one awaited read and treating null/failure
as a valid order scope in the next.** The initial failure can omit admission
orders, and a dependency change can retain a previous scope's cached orders.
One coherent projection removes that dependency without remounting the patient
workspace. Failure feedback is still required; software fault injection is not
proof of native power-loss recovery.

The current kardex tab also consumes that coherent projection (0.11.45). A failed
episode read cannot masquerade as a valid standing-only scope. Cached orders
remain readable with retry, without an empty/current-count claim on failure.

Current encounter selection shares one recorded-admission-time descending,
id ascending ordering across status, detail, current/historical fallback,
publication and new raw forms. Imported duplicates with tied or unknown times
previously produced different contexts between those readers. The id is a stable
fallback, not evidence of clinical precedence. Existing associations/draft
contexts are not changed and duplicates are not silently closed. Patient-list
locations use a window over only live active episodes, retaining one consistent
location per patient in one SQL read. This avoids arbitrary Map winners and
lookups for each archived patient; nested subscriptions watch the real table.

Today and timeline expose failed sources and retry, withhold unreliable totals
and empty/success claims, and retain available rows. `ErrorNotice` keeps technical
diagnostics behind an explicit details action; displayed details remain redacted.
The timeline's bounded source projections are merged in memory (see the0.11.41
contract below). Large-phone/pressure/full-shift acceptance remains separate.

`EditGate` requires the read error and retry callback. Failed initial reads (including
a previously empty result) show retry instead of loading forever or claiming absence.
Once a row is loaded, the gate supplies a `readNotice` slot to the same form instance.
Forms place it inside their existing `Screen`, preserving keyboard/scroll ownership
and local input through refresh failure/retry. This explicit slot avoids a second
screen wrapper or hidden context in generic UI primitives. Notes and consult answers
keep their own draft/conflict handling while exposing equivalent read/retry feedback.
This is read recovery, not autosave for forms that still require explicit Save.

**Rejected: SQLCipher via op-sqlite.** It would encrypt the database file itself. Android
already encrypts app-private storage at rest (FBE, default since Android 10), so SQLCipher
buys defence-in-depth against a rooted or forensically imaged device — a real but narrow
threat — in exchange for a less-maintained native module and a harder upgrade path. The
higher-value encryption is on backup files, which actually leave the device. Revisit if the
threat model changes.

**Rejected: a hosted backend (Supabase/Firebase).** Patient data on a third-party server
is the wrong default for a personal clinical record, and every major provider blocks
Iranian IPs, which would make the app depend on a VPN to open a patient chart on a ward.

---

## Follow-up reminder intent commits before Android side effects

SQLite and Android's alarm scheduler cannot share a transaction. Cancelling the old
alarm and scheduling the new one before writing the follow-up left the wrong alarm
active when the database write failed. The regression test reproduces that ordering.
Clinical create/update/complete/delete now commits first, then reconciles the alarm.
Native failures do not turn a successful clinical save into a reported save failure.

Migration `0013` adds `reminderRevision` (SQL default 0) and
`reminderAppliedRevision` (SQL default -1). Clinical mutations increment the desired
revision in their synchronous transaction. A worker marks repair pending before
touching Android and acknowledges only after native success and a fresh read of the
same intent. It compares both the revision and request content: restoring an older
database can replace content without increasing its revision. Jobs for one follow-up
are serialized; a bounded retry loop observes newer edits rather than acknowledging
an earlier alarm against them. Pending markers survive restart and old-backup import.

The native identifier is deterministic (`medos.follow-up.<id>`), so retry after a
successful schedule but failed database acknowledgement replaces one request. Legacy
random ids are cancelled first. This behavior was checked in the installed Expo
Android implementation (`ExpoSchedulingDelegate`, `SharedPreferencesNotificationsStore`
and `NotificationsService.createNotificationTrigger`); native delivery still needs
device acceptance. A strict cancel API exposes failures; legacy best-effort callers
are not evidence of confirmed cancellation.

Startup and foreground upkeep repair interrupted work and re-arm future reminders
without permission prompts. Explicit creation/retry can request permission. Cards
show a short retry action when repair is pending or a future reminder is unavailable.
The completion dialog retains its input on failed clinical save. Restore attempts
follow-up, task and occasion repair, and reports failed repair as housekeeping rather
than pretending the already-imported clinical data was untouched.

Trade-off: an old alarm can still fire between a committed edit and successful repair,
especially while the app is stopped. OS permission, channel settings, battery policy,
force-stop and exact delivery time are separate from successful scheduling. Tests
cover SQL/native failures, overlapping edits, older schemas and component handlers;
they do not prove Android delivery. Tasks and occasions now use the same ordering
contract, with their separate lifecycles described below.
No generic job framework or new dependency is introduced for these two counters.

---

## Task deadlines: persist raw drafts before applying a schedule

Migration `0014` adds optional task reminders and per-task raw schedule drafts. The
collapsed editor preserves incomplete Jalali date/clock text, the deadline toggle and
alarm choice. Closing saves the draft; Apply validates it and atomically updates the
actual deadline/reminder intent while clearing that draft. Turning off the deadline
also turns off its reminder. An overdue deadline is valid without a new alarm.

Tradeoff: applying a schedule requires one explicit action, even though its raw draft
autosaves. This avoids silently retaining an old parsed date or moving an alarm while
the user is halfway through typing. CAS draft revisions reject competing writes;
an applied-schedule signature rejects stale schedule changes without treating a
concurrent title autosave as a conflict. Conflict resolution shows the stored value
before explicitly keeping local input or loading the saved version. Reopening the
editor reads the current row rather than relying on a potentially stale screen prop.

Tasks use stable native ids `medos.task.<id>`, database-first changes and serialized
desired/applied revision repair. Completion, cancellation, deletion and patient
deletion cancel the reminder; reopening/restoration re-arms eligible future work.
Permission refusal does not discard the task. Startup, foreground and backup restore
repair task reminders alongside follow-ups. Invalid/unapplied raw dates never change
the OS alarm. Native delivery and interrupted restore still require device evidence.

Patient tab changes, including URL changes, flush mounted autosave fields before
unmounting the old tab. A failed flush retains the editor. Updating state during
render solely because a route parameter changed bypasses this safeguard.

---

## Occasion reminders survive native failures

Migration `0015` adds the same desired/applied revision counters to `occasions`,
with SQL defaults for old backups. Creation and editing validate the date and live
doctor inside a synchronous transaction; only then is Android called. Deletion
preserves the old native id until cancellation succeeds. Doctor deletion stamps
the doctor and their occasions atomically; a rename also marks their alarms for
refresh in the same transaction. Deletions are audited without private text.

The worker uses `medos.occasion.<id>`, retires legacy random ids, serializes requests
per occasion and checks current content before acknowledgement. Repair includes
disabled/deleted occasions and deleted doctors with pending cancellation. It runs
at startup, foreground and restore without asking for permission. Restore reports
incomplete native work separately from imported data. Explicit save/retry may ask
for permission; a failed alarm does not mean the occasion failed to save. The form
states that distinction and the occasion row offers retry only when needed.

Tradeoff: the committed intent and native alarm cannot change atomically. An old
alarm can still ring before successful repair; no software test proves delivery,
permission/channel settings, reboot behavior or a full interrupted restore on a
phone. Occasions still need a separate raw-draft/autosave implementation. These
changes add neither a background service nor a general job framework/dependency.

The notification body uses the occurrence actually being scheduled, including the
following year when this year's lead time has passed. Editing a recurring Esfand 30
uses a valid leap-year reference date, preserving month/day instead of normalizing
them to Farvardin 1. This does not change the existing non-leap occurrence policy.

---

## UUID primary keys, soft deletes everywhere

Autoincrement integers make offline multi-device merges require renumbering. UUIDs cost
a few bytes per row and remove the problem permanently, which matters because a laptop
client is on the roadmap.

Nothing is hard-deleted. `deletedAt` is stamped and queries filter on it. In a clinical
record, an accidental delete during a shift is far more expensive than a wasted row.
Side effects follow the stamp: deleting a patient cancels their reminders, restoring them
reschedules, and both are written to the audit log.

---

## Schema evolution: additive only

The app is installed with real data, and restore must accept backups made by older builds.
So migrations only add: new tables, new columns. A new column is nullable or has an
SQL-level default — drizzle's `$default()` runs in JavaScript, which neither satisfies
SQLite's `ALTER TABLE … ADD COLUMN … NOT NULL` nor fills the column when an old backup is
imported. Restore copies the columns both schemas share; everything else takes its default.

When an update brings migrations to a database that already holds data, startup first takes
a plain snapshot (`VACUUM INTO`, newest three kept). drizzle applies pending migrations in
one transaction, so a failing migration rolls back by itself; the snapshot covers the worse
case, a migration that succeeds but reshapes data wrongly. A backup made by a *newer* schema
is refused rather than imported with its new columns silently dropped.

Local safety-snapshot retention creates a UUID-named `VACUUM INTO` result and checks
that its file exists and is nonempty before pruning earlier copies. A failed write
keeps all earlier snapshots; cleanup failure keeps extra files. This needs temporary
space for one extra snapshot. Same-millisecond calls cannot collide, and the current
copy survives clock rollback. This check is not a power-loss or restore acceptance test.

CI regenerates migrations and fails if that produces anything: a schema edit without its
migration never reaches the phone.

---

## Startup pipeline

`StartupGate` (`src/features/startup/`) renders nothing but a spinner until, in order:

1. the connection is open with `foreign_keys`, WAL, `synchronous = FULL` and
   `busy_timeout` set (`db/client.ts`, at module load, before any query can run);
2. `startDatabase()` — snapshot if needed, migrations, seeds;
3. a restore that was killed halfway is undone (`recoverInterruptedRestore`);
4. search indexes are rebuilt if their version changed;
5. stored lab flags are recomputed if the rule that sets them changed.

A failure is shown (with the error text redacted), logged, and never swallowed: carrying on
against a half-migrated schema would fail later in more confusing ways, or write bad data.
Then `LockGate` covers the app until the lock setting is known — a locked app must not flash
patient data for the milliseconds before it knows it is locked.

---

## The `searchText` column

Persian has several ways to type the same word: Arabic `ي` vs Persian `ی`, `ك` vs `ک`,
optional ZWNJ half-spaces, three digit sets, and — in text copied from a PDF — Arabic
presentation forms. A naive `LIKE` on the name column makes the patient list silently fail
to find people.

Every searchable table carries a denormalised `searchText` built on write, which folds all
of that into one canonical form (`normalizePersian`: NFKC, letter folding, Latin digits,
marks stripped). Phone numbers go in normalised, so `+98 912…`, `0912-…` and `۰۹۱۲…` match.
Queries normalise the input the same way and match each word independently and literally
(`%` and `_` are escaped), so `رضایی علی` finds `علی رضایی`.

The index must be rebuilt from the *merged* row on update, not from the patch — otherwise
editing a phone number wipes the name out of the index. When the folding rules or the
indexed fields change, `SEARCH_INDEX_VERSION` is bumped and every row is re-indexed once at
the next launch (also after restoring a backup made under a different version).

A patient's index also carries what lives in other tables but is how they are remembered on
a ward: every live diagnosis, and the open episode's ward, service and bed (as `تخت 12`, so a
bare `12` does not match every national id). `features/patients/search-index.ts` rebuilds it
whenever a diagnosis or an episode is written, inside the same transaction where there is one.

**Rejected: SQLite FTS5.** Better ranking, but it needs its own virtual table, triggers,
and a second migration path, and it does not solve the normalisation problem on its own.
The current scan approach still needs measured large-record acceptance; it is
not a guarantee of instant search on a lifelong dataset.

---

## Numbers as people type them

Lab values arrive as `۱۲٫۵`, `12.5`, `7,500`, `<0.01`. `parseDecimal` accepts Persian and
Arabic-Indic digits, `.` or `٫` as the decimal point, and commas only as thousands
separators. `12,5` — a European decimal or a typo — is rejected rather than guessed: the
value is still stored and shown exactly as typed, it just is not plotted or flagged. A lab
value read as a thousandth of itself is the kind of error this app must not make.

---

## Gregorian storage, Jalali display

Dates are stored as ISO `YYYY-MM-DD` or unix milliseconds and converted at the edge.
Storing Jalali strings would break sorting, range queries and any future export. Formatting
accepts only the storage formats; anything else renders as "—" instead of being handed to
`new Date()`, which would read `1403/05/12` as the Gregorian year 1403.

The deliberate exception is `occasions`, which stores a Jalali month and day directly for
recurring birthdays. Converting a stored Gregorian date back to Jalali each year drifts by
a day across leap years, which would send a birthday message on the wrong day — the exact
failure the feature exists to prevent.

---

## Typed settings, and what a restore keeps

Preferences live in the `settings` table as JSON, declared per feature with
`defineSetting(key, zodSchema, default)`. Every read is validated: a missing, corrupt or
wrongly typed value yields the default instead of reaching a screen. Every write is
validated too, so a bad value fails where it was written. Settings travel with backups —
except keys starting with `backup.` (folder grant, schedule, last success), which describe
the phone doing the backing up and survive a restore.

Secrets are never settings: the backup key lives in the Android Keystore via SecureStore.

---

## Encounter mutations and status repair

Episode creation/edit/discharge/deletion read their live patient and episode in
the same synchronous transaction as the write, record-count guard and merged
search update (0.11.12). An awaited pre-read allowed a new admission to arrive
before a correction wrote the old active state. A closed/superseded episode
cannot discharge the current patient; a deleted parent cannot accept changes.
Clinical SQL failure rolls back episode, orders, patient status and search together.

Status repair also reads and writes atomically. Startup repair uses the same
ordered active-episode query as individual repair, rather than applying imported
duplicates repeatedly in join order. It retains those episodes. Ambiguous multiple
active episodes refuse discharge until corrected; no silent history merge occurs.
Repair's per-patient ordered reads favor consistent behavior; long-term dataset
startup cost still needs measurement. Manual encounter/discharge forms guard
repeated submits before React rerenders; 0.11.13 adds raw-draft recovery below.

---

## Backups

The format is specified in `src/features/backup/format.ts`, completely enough that someone
with the passphrase and that comment could write a decoder. In short: a 48-byte header,
then AES-256-GCM over 1 MiB chunks in the STREAM construction (a nonce of random prefix,
chunk counter and last-chunk flag; the header as associated data), so chunks cannot be
altered, reordered, dropped or truncated without detection. Inside is a simple archive: a
JSON manifest, the database snapshot, and media files.

- **Key derivation:** scrypt (N=2^15, r=8, p=1). The passphrase is normalised first, and
  the normalisation scheme is recorded in the header. Scheme 2 folds what different
  keyboards produce for the same key (Arabic/Persian yeh and kaf, three digit sets,
  invisible marks), so a passphrase typed on another phone's keyboard still opens the
  backup. Schemes are frozen by test vectors; new rules get a new scheme number.
- **Cipher:** AES-GCM runs natively (Android's javax.crypto, via expo-crypto). A pure
  JavaScript AES is too slow on the phone's engine for a library of photos. The bytes are
  standard AES-GCM, and the test suite checks them against an independent implementation.
- **Header values are range-checked before use** — scrypt cost and chunk size are read
  before anything can be authenticated, so a damaged file must not be able to demand
  gigabytes of memory.
- **Restore order:** decrypt everything into a scratch folder and verify the end of the
  stream → keep a snapshot of the current database → move media into place → replace the
  database in one transaction. A wrong passphrase, a damaged file or a foreign file fails
  before anything on the phone changes. Scratch folders, which hold plaintext, are deleted
  on every exit path.
- The audit log is merged on restore rather than replaced, and the OS's reminders are
  cancelled and rebuilt from the restored rows.
- **Destination evidence and retention:** after copying, locate the provider's returned
  document and compare its bytes with the source through EOF. Only that result permits
  pruning old backups. A known equal size with no readable destination handle is retained
  as `size` evidence, visibly weaker; unknown size needs a successful read-back. Missing
  metadata/files, read errors and mismatches fail without pruning. This deliberately uses
  more storage on providers that cannot be read back. Delivery time and evidence are
  stored atomically; legacy deliveries have unknown strength. New file names include the
  run UUID and copies refuse overwrite; retention protects the just-verified name even
  after a clock rollback. Archive bytes, passphrase schemes and old-file restore support
  are unchanged. Provider/device behavior and actual restore remain separate acceptance
  checks; equality to the source does not validate every record inside an archive.

Backup, restore and interrupted-restore recovery acquire the same in-process exclusion
before their first await (0.11.10). A rejected attempt releases it even if a native
source handle cannot close. In 0.11.12, complete call-file import/retry/cancel jobs
reserve a shared job lease before yielding; maintenance refuses while any job is
active, and new jobs refuse maintenance. Independent imports remain concurrent.
The lease covers reservation, native copy/hash, clinical commit and cancellation
cleanup. Automatic backup skips busy acquisition without inventing a failed run.
This is a small in-process boundary, not a general lock on ordinary clinical
writes, photo workflows, old editors or another process. In 0.11.14 the lease
also covers each stopped-voice copy and metadata/draft acknowledgement. It does
not cover active recording, all editor writes or a retry after dataset replacement.
Each archive entry captures a validated exact byte length once. Streaming rejects
growth/shrinkage, premature EOF and unknown size while allowing bounded short reads.
These guards prevent an authenticated but internally misframed archive; they do
not prove physical power-loss durability. No format or passphrase scheme changes.
Manual backup now refuses unresolved media just as automatic backup does.

Recovery markers are operational state, not preferences: malformed JSON or unsafe
folder names refuse recovery/backup/restore and retain displaced copies. Falling back
to `null` would incorrectly delete the only old media. Original schema-0000 core
tables/columns are checked before SQL replacement; later optional tables may still
be absent in older backups, and a genuinely empty valid MedOS database remains valid.
Final progress/handle errors after a committed restore are warnings about changed
data, never a false claim that replacement did not happen. File/SQLite race and failure
tests cover this ordering; native process interruption and SAF behavior require their
own evidence. No archive scheme, schema, permission or dependency changed.

---

## Forms: load, then initialise

Date/time fields report validity separately from their last parsed value. Invalid or
incomplete text must never authorize saving that older value. Every consumer passes
`useDateValidation().setValid` and checks `check()` before its explicit write. This uses
a ref so a text event followed immediately by Save cannot observe stale React state.
Day and clock validity stay independent; presets repair the day only, and an explicitly
unknown admission hour removes only clock validation. Most manual forms still
hold raw unfinished input locally. Patient, task and follow-up draft consumers
opt into controlled raw recovery separately; validity alone is not crash recovery
or an independent backup.

Task previews stay short, with separate searchable/paged lists and a detail route shared
by patient/global tasks and capture destinations. Counts use the same WHERE conditions as
their lists. Priorities have explicit ranks: lexical order is not clinical urgency. Text
edits use the existing autosave group; partial task writes read/merge/index/write within
one synchronous transaction so overlapping field saves cannot drop search terms.

Past shifts use read-only queries and never become active when viewed. Their history
includes removed memberships, because those can still hold a handoff, with a removal
label and without joining deleted patient identities. It does not present the encounter's
current ward/bed as where the patient was at that historical time: that needs actual
location snapshots/events. No new schema, storage framework or dependency was needed.

Autosave completion is a boolean result, not merely a resolved promise. Note/capture
route removal uses the public Expo Router `usePreventRemove` hook to flush and resume the
original action only on success. Shift and round fields register with a screen-level
`SaveGroup`: every field must finish and still be clean before changing the current
patient, removing membership or ending the shift. This adds one shared exit check rather
than a separate navigation listener on each field. Failed saves leave the editor open
with a retry action; an in-flight write counts as unsaved. Explicit draft discard waits
for outstanding writes and only exits after the discard succeeds. Native back/gesture,
process termination and overlapping editors remain separate verification/recovery work;
no UI guard can preserve data the OS kills before it reaches storage.

Edit screens are split in two: `EditGate` loads the record (spinner while loading, a clear
message if it was deleted), then the form component initialises its state from it once.
Copying a loaded record into form state with an effect shows an empty form for a moment,
can overwrite what the user started typing, and — if the record had been deleted — would
save the empty form as a new record.

---

## Drafts: the text is safe before the record exists

The note editor writes what is being typed to `note_drafts` continuously (`lib/autosave.ts`
schedules it: a short debounce, plus a hard ceiling so continuous typing cannot postpone the
write for ever), and a stopped recording is copied into media storage before its
draft metadata is acknowledged. The
note itself is still written once, when the user saves — a chart entry is a decision, not a
side effect of typing — and the draft is dropped at that point.

The save path now flushes the draft and publishes it in one synchronous transaction:
note, exact-content version, voice attachment metadata and retiring the draft. Any failure
rolls them all back, keeping the draft retryable. Media bytes must already be stored before
this transaction. A late autosave cannot detach a linked draft or overwrite a retired one;
retired/mismatched/deleted targets now reject rather than report a successful no-op.

This is why the editor's own live query is read only at mount: it is watching a row the same
screen is writing, and feeding those writes back into the fields would fight the keyboard.
Drafts nobody finished are surfaced on Today rather than left to be found by accident.

### Stopped voice acknowledgement (0.11.14)

`VoiceRecorder` awaits its caller's promise and retains the same stopped recording
object on failure. A compact retry replaces the record button; a second recording
cannot overwrite pending work. Permission/start/stop are serialized before React's
disabled state updates. Playback-mode and haptic housekeeping do not decide whether
audio metadata was saved. Post-save navigation runs only after acknowledgement;
when the screen's exit flush owns navigation, it cannot cause a second automatic Back.

Every recorder consumer sits in its screen's one `AutosaveScope`. Registering the
recorder beside text fields makes patient-tab changes, publication and Back await
both. Do not add a second `usePreventRemove` hook to the same route: navigation's
visited-route replay can let one handler bypass the other. The recorder's callback
flushes only its own draft writer, avoiding a recursive wait on its own pending job.

`stageRecording` copies without consuming the source, compares a known positive
source/destination byte length, and shares one in-process staging promise for retries.
Attachment publication rechecks the live polymorphic target and canonical patient in
its synchronous transaction. Same-file voice replay requires the same live binding,
duration, length, MIME type and supplied timestamp. Deleted attachments are not revived.
Capture kind and voice metadata commit together; changing an unfiled capture's patient
also updates its media owner atomically. Note-draft voice JSON now optionally retains
the ISO recording time; old drafts keep their former timestamp fallback. There is no
SQL schema/migration or backup-format change.

Tradeoffs: keeping the cache source temporarily uses extra bytes. Byte-length equality
is not a hash comparison or a durability guarantee. The staging map and pending recorder
are process-local, not a journal: process death before acknowledgement, missing cached
copies, restore-generation conflicts, full-disk recovery and native interruption still
need a persistent operation protocol and acceptance evidence. This bounded fix must
not be advertised as complete voice/crash/restore recovery.

Consult answers have a narrower lifecycle: one recoverable response/instruction draft
on their existing consultation row, separate from the published response and status.
Three additive, SQL-defaulted columns avoid a generic draft framework or a duplicate
consult entity. The editor owns both fields and uses one autosave scheduler; background
and route exit flush it. Publishing checks the persisted draft revision, writes the
answer/search/status and retires the draft in one synchronous transaction. Retrying the
same publish cannot alter the original response timestamp. Cancelled drafts remain
readable from the consult card. Drafts do not enter clinical search as confirmed answers.

The draft revision is an optimistic concurrency token, not a history table: stale editors
cannot overwrite newer saved text. On conflict the local text stays visible; comparison
shows the stored version and replacement requires an explicit choice of that revision.
Background conflict retries stop until another edit or explicit retry. The dedicated
answer route avoids losing an inline editor when changing a patient tab; its seed stays
mounted through later query changes. Other edit flows do not yet share this conflict
protection. Full consult correction/history and native
process-death/back testing remain separate work. The autosave delay is still an exposure
window for text not yet committed to SQLite.

A refresh failure must not unmount an editor that already has a record: task,
round and note screens retain their fields and show the read error inline. Initial
note/draft failures block the editor and show an error instead of waiting forever
or opening a blank form over an unread draft. These are distinct cases. Component
tests inject read failures alongside real SQLite write failures and verify retained
text can subsequently be saved; native navigation remains a separate gate.

Unsubmitted consult questions use `consult_request_drafts` (migration 0012), one
active draft per patient. Service and question are persisted as one exact-text
document with a revision check. A partial question is not a pending consult and
does not appear in outstanding work. Explicit publication creates a pending consult
and retires the draft in one synchronous transaction, with an idempotent retry link.
It does not mark the request sent. The encounter at first persisted capture,
including null, is preserved through a later admission; a soft-deleted/closed
encounter remains provenance and is not presented as a current encounter. Direct
consult creation now also rejects missing/deleted patients and wrong-patient
encounter links. The inline form joins the patient autosave group and flushes before
opening an answer editor. Failed writes keep the form mounted; conflict replacement
requires the exact displayed revision. Later read errors are visible without
resetting either the task or request editor. Native recovery remains unverified.

Quick-add tasks use a separate `task_drafts` table rather than a new `tasks.status`:
unconfirmed text must not appear in open work, Today counts or task history. A partial
unique index allows one open draft per patient, plus one global draft. The patient's
draft can be resumed from either the record or a round; its original shift association
is preserved, including an explicit null. The editor owns one id/revision and rejects
stale writes. Publication creates the task and soft-deletes/links the source draft in
one transaction, retaining the original title and making retries idempotent. A new draft
can then be started in that same scope. Empty form mounts write nothing.

The inline task editor registers with its screen's SaveGroup; patient tab changes and
record edit/delete actions flush that group, as existing round transitions already do.
A standalone tasks preview creates a scope only when none exists. Recovery is inline,
not another dashboard section. Later patient-query errors display above the last loaded
record instead of unmounting the editor. These guards still require native navigation
and process-death acceptance; uncommitted keystrokes are not an independent backup.

The capture screen uses the same machinery for a different reason. Its row **is** the
draft: `CaptureWriter` creates one `capture_inbox` row the first time anything on that
screen produces something worth keeping — the keyboard, the recorder or the camera,
whichever comes first — and hands the same id to the other two. Leaving the screen flushes
what is waiting and then drops the row again if it turned out to be empty, so opening quick
capture by accident costs nothing and recording into it costs nothing either.

`components/autosave-field.tsx` applies the same rule to a single field on a row that
already exists — the shift summary, the handoff note. Writing those on every keystroke is
the obvious implementation and the wrong one: the row is being watched by a live query, so
each write pushes its own value back at the input, and a write that lands slower than the
next keypress makes the field snap back and the cursor jump. The field owns its text while
it is being edited and writes on a timer. Because it reads both its starting value and its
target once, it has to sit inside something keyed per row.

### Atomic writes and exact note versions (2026-09-23)

Feature write helpers accept `DbTransaction` when multiple entities must commit together.
The public async wrappers open a synchronous transaction; helpers never await, open their
own transaction, or perform file/network work. This makes capture filing atomic across
the destination, its version, attachment ownership and the capture's filed state. Repeating
the same filing returns the existing destination; a different kind/patient is refused.
Failed capture creation clears its cached promise so a retry can use the newest input.

Note version equality compares each exact stored field, including doctor and SOAP section.
Search-normalized text is unsuitable: moving "pain" from Subjective to Plan previously
looked identical. Stored legacy hashes remain readable but are not used to decide equality.
New version timestamps are monotonically ordered per note even within one clock tick;
the clinical observation time (`noteDate`) is unchanged. Existing history is never pruned.
Previously missed versions cannot be reconstructed from the current note.

Rejected: a new persistence framework or event-sourcing subsystem. Small composable
transaction helpers close these failure windows without a schema change or dependency.
Failure-injection and concurrent-call tests run on SQLite with shipped migrations; native
process-death and filesystem durability require separate device evidence.

---

## Forced RTL at build time

`expo-localization`'s config plugin sets `forcesRTL: true`, which bakes RTL into the
native build. `flexDirection: 'row'` then reads right-to-left everywhere with no per-screen
work.

The alternative — `I18nManager.forceRTL()` at runtime — requires an app reload to take
effect and leaves a window where the first render is mirrored wrongly. The cost of the
build-time approach is that running the app without a fresh native build produces a
silently LTR layout, so `src/app/_layout.tsx` warns in development when `I18nManager.isRTL`
is false.

---

## Clinical numbers stay Latin

Persian digits are used for dates, counts and UI chrome. Doses, lab values and vitals
render in Latin digits via `<Text numeric>`.

A screen mixing `۱۲٫۵` and `12.5` invites a misread, and a misread dose is the one class
of bug this app must not introduce. This is enforced by convention rather than by types;
`CLINICAL_DIGITS_STAY_LATIN` in `src/lib/persian.ts` documents it at the source.

---

## Errors: logged on the phone, never with patient data

`installGlobalErrorLogging` records uncaught errors, the route error boundary records
render crashes, and `alertError` records handled failures — all into a small log file in
app-private storage that the owner can read and share from Settings. Everything passes
through `redactErrorText` first: drizzle puts a failed query's parameter values into its
error message, and those can be a patient's name or national id. Nothing is ever sent
anywhere automatically.

The same concern covers what Android shows outside the app. Since 0.10.0 the Recents screen
gets no screenshot of MedOS on Android 13 and later (`plugins/with-system-bars.js`); its
thumbnail used to be whatever record was last open. Screenshots stay allowed, which is why
this is not `FLAG_SECURE`: that would have blocked them as well.

---

## Testing

The parts that would fail silently are the parts with tests: Persian normalisation and
search, number and date parsing, backup encryption and restore, and every query with a
rule in it.

- Queries run for real, against SQLite compiled to WebAssembly (sql.js), created through
  the app's own bundled migrations and drizzle's own migrator. The restore tests attach one
  such database to another exactly as the phone does.
- Native modules are replaced by stand-ins that keep their contracts: `expo-crypto` by
  Node's Web Crypto (including its 1024-byte randomness limit), notifications by a recorder
  of what the OS would hold.
- Where a stand-in could hide a mistake, an independent check closes the gap: backup
  chunks are verified against a second AES-GCM implementation, key derivation against the
  RFC 7914 scrypt vectors, and both passphrase schemes against pinned keys.

**Rejected: UI snapshot tests.** They break on every styling change and catch little that
a type checker and the real app on a phone do not.

---

## npm workspaces monorepo with one app

`apps/mobile` is the only workspace today. The structure exists so that adding
`apps/web` and `packages/core` later is a move, not a rewrite. `metro.config.js` already
carries the workspace resolution config.

One gotcha found the hard way: `resolver.disableHierarchicalLookup` must stay **off**.
It is standard advice for pnpm setups, but under npm workspaces it breaks any package
reaching for a transitive dependency nested inside another package — `react-native-reanimated`
requiring `semver` is the case that surfaced it.

---

## Call recordings come from the dialer, not from MedOS

The owner wanted calls recorded and kept with the patient. Since Android 10 only the system
dialer may capture call audio (`VOICE_CALL` needs a system permission); an ordinary app that
holds the microphone during a call gets silence or is refused, and the workarounds
(accessibility services, speakerphone capture) are one-sided, fragile across OEM updates and
exactly the kind of permission a clinical app should not ask for. Samsung's dialer records
both sides itself, into `Recordings/Call` — but only where the region allows it: the owner's
phone runs a Gulf (XSG) firmware whose call settings have no «ضبط تماس» at all (checked on the
phone; the `record_calls_*` keys in `Settings.System` exist on every firmware and prove
nothing). There a call-recorder app has to do the recording, and MedOS files its files.

So MedOS files what a recorder wrote (`features/calls/`). The owner grants that one folder
once through Android's picker (persistable SAF grant, nothing else becomes readable); the
list reads it on focus, parses who and when from the dialer's file name, and one tap copies
a recording into MedOS's media storage and writes a «پیگیری تلفنی» note with the audio attached.
The note, initial version, attachment, filed hint and durable retry link commit in one
synchronous transaction after the copy. The transaction rechecks that the patient is alive;
a failed transaction retains its verified copy for retry. It does not infer an encounter
from today's admission.
The copy means backups carry
it and deleting it from the dialer's folder loses nothing. Today counts the last two days'
recording candidates using bounded filename hints, not an exact count of unfiled content.
Any single audio file can be filed the same way, and MedOS is in
Android's share menu for audio (`plugins/with-share-target.js`): the recorder the owner uses,
Cube ACR, keeps its recordings in private storage, so «اشتراک‌گذاری» → MedOS → patient is how
they arrive. The share becomes a `medos://calls?shared=<hex URI>` link before React starts; a
file from another app's provider is copied through the content resolver.

Time provenance matters: a filename timestamp is a parsed source, not a verified clinical
time. A file-modification fallback is labelled as such. A shared recording without a
recognizable timestamp has unknown call time; its note uses import time with that distinction
in the body and attachment caption. The physician can review and correct the note.

The picker retains its source and selected patient on failure, blocks overlapping submits,
and offers retry for patient-read errors. A newer share arriving during a copy is not consumed
by completion of the previous import. Navigation failures after commit report that the file
was saved. The filename-based filed marker is a bounded display hint, not a unique import
identity: intentional reimport is available and equal names can collide. The badge now
says that this *name* was imported, never that the current bytes are filed. Folder rows and
playback use URI identity to avoid equal-name UI collisions.

### Durable audio-import operations (0.11.8)

Migration 0017 adds `call_imports`; no existing migration, backup format, route or
dependency changes. One explicit share/pick gets one UUID. It is not a content-deduplication
key: a deliberate fresh pick/share gets a new UUID and can create another note. Android's
share transform adds this UUID only while converting SEND to VIEW, keeps the converted
intent on `onNewIntent`, and retains that UUID through activity recreation. Invalid/legacy
links get a screen-local id; their process-recreation identity is not guaranteed.

Single-file selection reuses the already-installed DocumentPicker to obtain the
provider's display name. Expo File.name is just the URI basename: a Downloads
document can otherwise become `msf:17` in the note title and lose its audio
extension/date metadata. `copyToCacheDirectory: false` leaves copying behind the
durable reservation. The picker remembers its own location rather than accepting
our initial-folder hint. Its `lastModified` may silently fall back to the current
clock, so that value is not evidence of call time; only name/actual file metadata
are used. Source grants may expire; no new permission or native dependency was
added, and existing imported titles are not retrospectively guessed or rewritten.

The journal reserves patient, versioned source metadata and an owned
`media/imports/<UUID>.<extension>` path **before** native copy. `copying` can restart into
that unpublished destination; `ready` stores nonempty byte count and streamed SHA-256.
New copies are hashed once in 64 KiB chunks; ready retries re-read and compare the stored
bytes before publication, without requiring the old provider grant. A corrupt/absent copy
stays pending with an error; it is not silently replaced. Unknown call time uses the first
persisted import timestamp, not the later retry time.

An in-memory map serializes simultaneous retries of the same id. Persisted state/revision,
source/path and link comparisons reject stale or redirected work. `filed` links the one
note/attachment; retry returns that note, and a soft-deleted note is not recreated.
Copying never overwrites a path referenced by an attachment, including deleted attachments.

The existing calls screen shows recovery cards only for unfinished work. Resume needs no
second patient selection. Confirmed cancellation soft-deletes the operation as `discarding`,
waits for its in-flight copy to settle, then rechecks ownership/references before deleting
only its unpublished destination. Physical deletion followed by `discarded` is a separate
step: failure/process interruption leaves cleanup visible and retryable. Already-filed
clinical records and source files are not removed. Cancelled/filed journals are retained;
there is no general orphan sweep or automatic history pruning.

A native missing-source test returned to the patient picker without a visible
failure message, although retrying from the recovery card showed its dialog.
Alert invocation alone is not visible-error evidence across a modal transition.
The picker has an optional generic notice slot; Calls shows one short failed-write
message there, scoped to the exact pending source. Starting a retry clears it;
success, closing that source or a different incoming share cannot inherit it.
No diagnostic text or private source metadata is added to the notice.

This is a resumable filesystem/SQLite protocol, **not** a filesystem transaction, fsync
guarantee, full restore-concurrency guard or independent backup. An interrupted copy still
needs a valid source grant; a grant from another phone is not portable. Providers may not
expose a size, so unknown-size verification proves the stored bytes can be read and later
compared, not that they match an independently hashed source. Unselected shares, physical
power-loss/low-space/native fault, real recorder permissions and encrypted restore remain
separate acceptance gates. Native errors never repeat private source URI/name/path.

Recording inside MedOS was looked at again when the owner offered an accessibility service:
it would capture the same microphone Cube does, so the other side would sound no better — the
far end of a call is not available to any app that is not part of the system.

**Rejected:** recording inside MedOS (not possible with a real call), reading the dialer's
folder through broad storage permissions (`READ_MEDIA_AUDIO` reads every recording on the
phone), and filing automatically by matching the phone number to a patient (a relative's or
colleague's number, a shared line — the physician picks the patient).

---

## Scope boundary: records and validated physician-reviewed tools

The original records-only boundary excluded clinical calculators. On 2026-09-23 the owner
expanded the requested scope to clinical scores, precautions, screening and algorithms.
This is recorded in `AGENTS.md` invariant 10 and `IMPLEMENTATION.md`; it does not make an
AI-proposed formula validated or authorize automatic clinical action.

Implement deterministic offline tools only with primary source/version, intended population,
exclusions, explicit units, visible inputs, missing/stale-data handling, reference examples,
boundary tests and clinical review. Store confirmed calculations with immutable inputs,
output and tool version. Physician confirmation is required before adding output to a
record or plan. Do not auto-order treatment or convert an AI suggestion into a diagnosis.
Broad library coverage is a goal, delivered tool by tool; no clinical engine was added by
the scope update itself.

Tradeoff: this permits the owner's intended workflow, but adds source maintenance and
per-tool validation work. Personal notes/templates remain distinct from validated tools.
Seeded specialties and adult lab ranges remain editable defaults, not clinical authority;
no inferred critical flags or adult-to-child extrapolation.

---

## Direct ward navigation and bounded previews (0.11.4)

The patient-list URL is the filter contract: `status=current|all|<patient status>`
and `starred=0|1`. Current remains the default; searching that default finds old
records too. Today uses explicit admitted/all-starred routes and `resetSearch=1`
for a fresh list; returning from a patient preserves the existing search. Only the
read region resets on a scope change, because useLive intentionally retains rows
on refresh. Counts are unknown on failed reads, with a retry rather than false zero.

Today shows shift entry before previews. Due/upcoming follow-ups count the whole
matching query before showing five rows; `/followups` is the full virtualized
destination, not another top-level tab. The upcoming predicate is shared and uses
the local end of day. An active outcome prompt delays a mode/day scope change;
the old list keeps its accurate label and the original outcome until submit/cancel.
FollowUpCard is keyed by id inside the recycler because its prompt has local state.
This sacrifices some reuse to prevent another record inheriting the prompt.

Round actions sit outside its one keyboard-aware scroller. Screen alone owns the
bottom safe edge. The footer hides during keyboard input to leave room for editing,
without unmounting the card or save scope. Both actions still await SaveGroup and
require reliable membership reads; skip never marks reviewed. Larger touch targets
and wrapping text cost vertical space, but do not hide any record destination or
cap font scaling. No new dependency, schema, generic dashboard or navigation layer
was required. Software and native acceptance are separate in HANDOFF and plans.

---

## Shift read snapshots and final handoff writes (0.11.5)

Shift and round use one `activeShiftWorkspaceQuery` instead of separately reading
the active shift and its members. Its left joins preserve the difference between
no active shift and an active shift with no visible patients. All four source
tables are watched. The active-shift selector has a deterministic id tie-break.

`useShiftWorkspace` retains the displayed snapshot while a change to shift,
membership identity/order or reviewed state could unmount an autosave field or
move the round cursor. The mounted fields must flush successfully before the new
snapshot is adopted. Read failures retain the old view with retry; stale totals,
completion claims and membership/status actions are withheld. A newer snapshot
cancels adoption of an older one, not the pending writes. Inputs remain keyed by
shift/member/patient; this gate never copies incoming text into local form state.

`saveShiftPatientText` verifies the shift/member/patient identity captured on mount
and preserves exact whitespace. A final write to an already removed membership
updates only its text, retaining `deletedAt` and the original links. The handoff
remains readable in shift history; a re-added patient gets a separate membership.
Recovery is audited with the membership id, never text. The strict general update
API continues to refuse removed memberships. Closed shifts reject late additions,
reviewed actions and a repeated close that would overwrite their end time.

Tradeoff: structural refresh can briefly wait for local storage, with a small
retry notice on failure. One join repeats shift columns per member; the intended
ward list is small, and it prevents an inconsistent pair of reads. No generic
sync framework, schema or dependency was added. This does not supply full shift
text revision history, resolve two independent editors' competing text writes,
or prove crash/power-loss durability; those remain separate acceptance work.

---

## Raw patient-form drafts and explicit publication (0.11.7)

Migration 0016 adds `patient_form_drafts`, with one open `new` scope and one per
patient. Opening an untouched form creates nothing. The version-1 JSON document
stores every raw field, including incomplete Jalali birth-date text and invalid
age, plus the original editable values for an existing patient. The codec rejects
unknown/malformed documents with a generic error; it never falls back to a blank
editor or logs the document. Raw Jalali text is input, not a stored clinical date.
Published birth dates remain Gregorian ISO.

The caller's explicit `now` is used for both two-digit year expansion and future
validation, including the final conversion and three-way comparison. A simulated
clock must not expand a short year against the real system clock. Four-digit
dates and the existing separator grammar are unchanged.

The gate reads the draft before mounting a keyed editor. Later read failures show
retry inside that same editor. `usePatientFormDraft` uses the existing Autosave
queue (800 ms quiet period, 3 s ceiling), background flush and always-on removal
guard. A failed write retains input and blocks leaving. Inputs and repeat submit
are locked through publication and duplicate confirmation. The optional controlled
raw-text contract on JalaliDateField preserves invalid text without altering its
existing uncontrolled consumers.

`form-draft-queries.ts` owns synchronous SQLite transactions. Draft revisions are
compare-and-swap tokens, not full history. Save does not touch a clinical record.
Publication validates the persisted raw fields, checks target liveness and creates
or updates the patient together with soft retirement and its retry link. A retry
of the same token returns the same patient; retirement failure rolls back the
clinical write. The shared transaction helpers in patients/queries.ts preserve
encounter-derived status, phone normalization and the merged search index.

For edits, a three-way comparison publishes only locally changed fields. Other
background fields, stars and tags survive. A conflicting edit to the same field
requires an explicit comparison. Keep mine rebases only local changes, checking
both the displayed draft revision and current editable chart values in the same
transaction. Another intervening change conflicts again. Loading the stored
version and discarding a draft require confirmation and wait for in-flight saves.
Discard is soft and audited by id, without clinical text. A final autosave can
retain text for a soft-deleted patient but cannot publish or revive that patient.

Tradeoff: a separate draft row/codec costs one additive table and an explicit
publish action. It avoids incomplete patients in lists and silently converting
invalid text into facts. Existing backup table discovery includes these drafts;
restoring an older backup clears drafts from the replaced dataset. No new route,
dependency, general sync framework or clinical calculator was added. The stored
revision does not give permanent history of every patient field. Uncommitted
keystrokes, disk/power failure and native recovery remain bounded by the separate
release evidence; other manual forms still need their own recovery work.

---

## Raw admission, edit and discharge drafts (0.11.13)

Migration 0019 adds `encounter_form_drafts`, one open scope per patient for a
new episode and per episode for edit/discharge. The strict version-1 document
retains exact raw fields, including incomplete date/clock input, original form
values and the relevant clinical snapshot. Opening an untouched form creates
nothing. Confirmed dates remain Gregorian timestamps; an explicitly unknown
admission hour still uses 12:01 noon with the existing visible uncertainty.

The existing forms share a feature-local gate, Autosave hook and small status
notice. Identity, target, active encounters and raw draft are read together.
Later read failure retains the loaded editor; background/route removal flushes
the same serialized writer. Rapid field changes merge from its latest value,
not a stale render. No clinical record or discharge changes merely from typing.

Explicit publication validates the persisted raw fields with the caller's `now`,
checks patient/episode ownership and the displayed clinical basis, and applies
the clinical effect plus token retirement in one synchronous transaction.
Existing encounter transaction helpers are shared with the public mutations.
Failure rolls back patient status, encounter, orders, search and draft retirement.
Identical replay returns the same destination without another discharge audit;
different input is refused. Deleted destinations cannot be recreated by replay.

New admission checks its entire active context before superseding it. Edit and
discharge check the target snapshot; discharge also requires the uniquely active
target. A competing draft or intervening clinical change requires comparison.
Keep mine checks the displayed draft revision and current clinical snapshot
again. Loading stored input and discarding require confirmation. Discard is
soft and audited by id. Loaded final raw text can survive a soft-deleted parent
without authorizing publication or reviving any clinical state. Navigation
failure after commit is reported separately from a failed clinical write.

Tradeoff: a separate table/codec and explicit publication cost code and storage
but preserve incomplete inputs without partially admitting or discharging a
patient. Clinical snapshot conflicts are deliberately conservative; the user
sees changed fields/context before accepting their full form. This is not
permanent revision history of every clinical field. Table discovery includes
the new drafts in backups; older table-absent archives clear drafts from the
replaced dataset. No general form framework, route, dependency or permission.
Native interruption, ordinary writes/old editors versus restore and the other
manual forms remain separate acceptance gates.

---

## Raw follow-up drafts (0.11.11)

Migration 0018 adds `follow_up_form_drafts`: one open draft per patient, a
versioned raw document, revision, captured encounter and a published-follow-up
link. The document includes reason, method, priority and exact date/clock input,
including incomplete text. Opening an untouched form creates nothing. Confirmed
follow-up dates remain Gregorian timestamps. The initial defaults are captured
once and are not recomputed when reopening the draft.

The existing follow-up screen reads identity, draft and initial encounter in one
joined snapshot before mounting its editor. It uses the existing Autosave queue,
background flush and always-on leave guard. A later read failure retains the
editor with retry; a failed write retains input and blocks removal. The optional
controlled raw-input contract on QuickDateField preserves its existing uncontrolled
consumers. Preset selection changes the day without repairing an invalid clock.
The Date supplied in controlled mode is for presentation; publication validates
the persisted raw text with the caller's explicit `now`.

Synchronous query transactions check draft revision and patient/context ownership.
Explicit valid publication inserts a clinical follow-up and soft-retires its draft
with a retry link in the same transaction. The same token cannot create duplicate
work. Reminder reconciliation runs after commit and retains the existing repair
intent; native failure does not undo the clinical record. A later admission never
rebinds a recovered draft. Closed original encounters remain historical context;
deleted/foreign encounters and deleted patients refuse publication. Final raw text
can still be retained for a soft-deleted patient without reviving it.

A competing draft requires explicit comparison. Keeping local input checks the
displayed id/revision again and cannot change captured encounter or revive a closed
token. Loading another draft and soft discard require confirmation. Audit records
the discarded draft id, never its text. Comparison controls appear only on failure;
normal use has one status line and the existing publication action. Close retains
the draft, so its label is now Close rather than Cancel.

Tradeoff: one additive table and feature-specific codec/queries cost more code
than volatile component state. They keep incomplete inputs out of the clinical
list and make validation, ownership and atomic publication obvious to a reviewer.
There is no general form framework, new route, dependency or permission. These
revision tokens are concurrency protection, not permanent history of every field.
Other manual forms, restore versus ordinary writes/imports and native/power-loss
acceptance remain separate gates.

The live migration-count reader now refuses failed, missing or zero local metadata
instead of publishing schema zero or claiming a valid backup is newer. Historic
manifest parsing, including schema zero, and all archive/passphrase schemes remain
unchanged. Failures occur before destination publication or clinical replacement.

---

## Recording lifecycle versus file maintenance (0.11.16)

`reserveFileJob` extends the existing in-process file-work exclusion to lifecycles
that do not fit one callback. Its release is idempotent; `withFileJob` uses the
same acquisition rather than a second counter. Independent jobs remain allowed.
VoiceRecorder reserves before permission, keeps ownership through native start,
active recording, stop, staging and awaited metadata acknowledgement. Failed stop,
missing URI or failed acknowledgement retains ownership while the editor can retry.
Denied permission, failed preparation, intentional discard, a sub-500 ms stop or
successful acknowledgement releases it. Backup/restore/recovery refuse that
reservation before yielding; automatic backup skips it without a false failed run.

Unmount checks prevent a delayed permission/preparation result from starting a
recorder after its native object was released. Cleanup waits for an outstanding
operation before releasing ownership, and does not navigate a removed screen.
Normal screen/tab exit still uses the route's one AutosaveScope, not another guard.
This relies on expo-audio's installed native-object lifecycle contract; stand-in
tests do not prove every native cancellation path.

Tradeoff: a long recording or unresolved handoff postpones maintenance, even a
metadata-only backup. Starting ownership only inside `onRecorded` was rejected:
restore could replace the dataset during preparation/recording/stop. No journal,
schema, dependency, permission or general write lock was added. Process-death
recovery, ordinary clinical writes/old editors versus restore and original photo
capture remain separate gates; this reservation does not complete those contracts.

## Chart dates fit the plot (0.11.16)

Date labels use inward anchors at the first/last points and a conservative glyph
width budget for their actual format. A small pure sampler selects at most five
rounded point indices and reduces that count until adjacent labels have room.
Narrow plots retain only the latest date; single-point labels remain centred.
Every clinical point and the existing index-based spacing, units, bounds, numeric
axis and reference band remain unchanged. The old stride plus unconditional final
label could create six dates or a closely spaced final pair and clip the endpoint.

Tradeoff: fewer date captions on a narrow phone instead of collisions. All readings
and exact timestamps remain in the list. Width is a conservative estimate, not
native font measurement; real SVG rendering still needs screenshot acceptance.

## Native recording completion (0.11.17)

Installed expo-audio 57.0.5 can resolve Android `stop()` after catching a native
RuntimeException, leaving a cached URI while reporting `RecordingStatus.hasError`
on the main queue. A rejected-Promise stand-in was insufficient. VoiceRecorder
now listens to that public terminal event and uses a small pure
`RecordingCompletion` latch before handing a file to its caller. The expected URI
comes from the newly prepared native file; a previous-file completion is ignored.
A native error remains an error until explicit discard/new capture, even if a
later status contains a cached URL. Native error text is not stored as clinical
content.

The listener retained by the SDK uses stable refs. Stop duration/captured time
remain intact while confirmation is pending, and file-job ownership spans the
wait and the caller's awaited acknowledgement. Missing confirmation reports
failure after five seconds; a late successful event allows retry without another
stop or file copy. A reported native failure instead shows one confirmed-discard
action on the existing recorder. Discard clears the unacknowledged capture only,
never an existing clinical attachment. The route still has one AutosaveScope.
Forced unmount waits for outstanding work/confirmation timeout before releasing
ownership and never navigates a removed screen.

Tradeoff: a short asynchronous confirmation wait rather than treating the cached
URI as success; a lost terminal event requires retry. This uses the SDK's event
contract instead of relying on an undocumented JS return Bundle or patching its
native implementation. No dependency, schema, permission, new screen or generalized
event bus. It does not provide durable pre-ack recovery, retain all cache files
across crashes or validate physical microphone behavior. SDK upgrades must retain
the terminal-event contract; those native failure and recovery gates stay separate.

## Durable stopped voices on existing records (0.11.18)

Patient media and `VoiceNotesSection` now use `recording_jobs`, additive migration
0020. The recorder supplies a UUID after native completion; legacy in-process
callers receive one stable object-bound fallback. Identity, source URI, duration,
captured time, normalized patient and exact destination cannot change on retry.
The destination is `media/imports/voice-<uuid>.m4a`, separate from call-import paths.
The job is committed before the first native read/copy. A streamed source SHA-256
and positive byte count commit before copying; only matching destination bytes
become ready. Attachment, checksum and saved-operation link commit atomically.

Ready retries use the verified destination without needing the recorder cache.
An interrupted copy can also be recovered without its cache if it matches the
already persisted source fingerprint. Otherwise it may replace only its own
unreferenced partial copy, and only from a source that still matches. A changed
ready file is refused rather than silently replaced. Every async boundary checks
the complete captured intent; all work retains file-maintenance exclusion. Retry
and cancellation of one UUID are serialized. Saved replay checks the bytes and
original live attachment; a deleted or changed record is never recreated.

Recovery appears only for unfinished jobs on the original record and the existing
inbox, with one compact entry from Today. A recorder still holding a failed handoff
keeps ownership of its Retry/confirmed Discard; the inline list excludes that job
until remount. Its awaited discard callback prevents a cancelled journal from
stranding the route guard. No competing guard, new route or automatic reattachment.
If native completion never arrives, confirmation times out before storage begins;
explicit discard may clear that unconfirmed capture without a parent callback.
A failed metadata handoff still requires the parent's awaited cleanup contract.
Confirmed cancellation retires the job, waits for in-flight copy, and checks again
before removing its private unpublished destination. Live/deleted attachment and
note-draft references protect bytes. Failed cleanup stays visible for retry; the
original cache source is not deleted. Discard audits contain ids, never content.

Tradeoff: one small SQLite journal and streamed verification instead of a WeakMap
alone or a general job framework. No new dependency, permission or archive/key
scheme. Full backups include journal/media; a pre-journal restore clears jobs from
the replaced dataset. Native source confirmation remains owned by 0.11.17's latch.
`formatDuration` is pure so recovery text does not import the recorder/native audio.

This covers voices attached to existing records. New/edit note drafts and quick
captures still use process-local `stageRecording`; adapt those targets with their
own publication/conflict contracts next. It does not preserve active recording,
recover before the journal or source fingerprint commits, prevent cache eviction
before verified copy, or prove phone/power/low-space behavior. Ordinary writes and
old editors versus restore, original-before-crop and older orphan cleanup remain
separate work. Do not describe this as complete voice or dataset crash recovery.

## Authenticated AES output capacity and immutable null owners (0.11.19)

An unchanged, independently authenticated 0.11.17 archive failed native restore
on API 26. The installed expo-crypto Android implementation allocates
`Cipher.getOutputSize`, ignores the byte count returned by `doFinal`, and returns
the entire backing array. A direct native probe on AndroidOpenSSL measured
1,048,592 allocated bytes, 1,048,576 written/plaintext bytes, and an exact matching
prefix. The extra 16 zero bytes break framing between decrypted archive chunks.

`chunkCipher.open` still awaits native GCM authentication first. Plaintext length
is sealed length minus the fixed 16-byte tag. Exact output passes unchanged; only
the observed additional 16 all-zero bytes may be excluded at that known boundary.
Short, other-sized or nonzero extra output fails closed. Actual trailing zero
plaintext and the authenticated empty final chunk remain intact. No nonce, AAD,
writer, header, KDF or passphrase normalization rule changes.

Tradeoff: a narrow reader compatibility boundary is smaller and more reviewable
than replacing the provider, patching node_modules or adding a native fork. It
accepts only the observed authenticated capacity shape, not arbitrary padding.
Tests reproduce that shape after real WebCrypto authentication and still reject
wrong key/header/nonce/index/last flag, altered ciphertext/tag and damaged archives.
Native restore acceptance remains separate from the software witness.

Recording journals also compare `attachmentPatientInTransaction`'s canonical
result to the captured patient id, including null, after native reads/copy and
inside publication. The general attachment helper treats null as unspecified;
ignoring its returned owner let a future generic capture acquire a new patient
during copy while its journal retained null. The current enabled patient/note/topic
paths did not expose this race. Real migrated-SQLite cases pin source-read,
copy and ready-publication refusal without changing the helper's existing callers.
This guard does not enable persistent quick-capture or draft-note voices.

## Photo jobs versus file maintenance (0.11.20)

Photos now use the same in-process file-job exclusion as calls and recordings.
`attachPhotos` reserves before camera permission or the picker; its lease lasts
through every stored file and awaited attachment acknowledgement. The exported
`storeAndAttach` also reserves, covering callers that already have assets. It
copies target and source scalar values before yielding, preflights live targets
before native work, and retains the existing transactional publication checks.
Nested leases are supported and release independently in `finally`.

`LabsTab` owns its wider operation: picker, panel creation, storage and attachment
acknowledgement. Permission/picker errors are now inside its visible error path;
cancellation creates no panel. A ref suppresses repeated chooser callbacks while
the current job is pending; the existing button stays busy until it settles.

Tradeoff: a camera/picker still open blocks backup/restore/recovery until it is
cancelled or storage finishes. That is preferable to replacing the dataset under
a photo copy. This adds no route, native module, dependency or general job system.
The tests use real migrated SQLite, deferred native stand-ins and a wrapper that
pauses acknowledgement after the real attachment insert to pin lease lifetime.

This is not durable photo recovery or atomic panel-plus-file publication. A
storage failure after panel creation can still leave an empty panel and owned
unreferenced files; existing data is not silently deleted to conceal failure.
Ordinary clinical writes during restore and old mounted editors after replacement
still need write admission and dataset generation fencing together. This lease
does not prevent a request prepared before restore from starting afterwards,
preserve originals before the native cropper, or prove phone/power/low-space
behavior. Those remain separate delivery gates.

## Database replacement and editing intents (0.11.21)

**Problem.** An ordinary clinical write could succeed while restore was decrypting,
then be erased by its SQL import. A loaded note/order with a UUID also present in
the backup could later overwrite the newly restored row from old local fields.
An in-process file lease alone does not cover either behavior.

**Decision.** `lib/dataset-write.ts` owns a process-local generation and admitted
async-writer count. Restore reserves replacement before its first await and refuses
an active admitted writer. Before import commits, ordinary writes are rejected.
Failed import does not advance the generation; successful synchronous import
advances it before any await or housekeeping. Subscriber failures are contained
outside the media rollback catch. The explicit revocable restore capability is
passed to a separate Drizzle/connection facade on the same native connection;
there is no ambient trusted flag around async work. Factory failure releases both
dataset and file reservations.

`db/write-admission.ts` checks the installed Expo driver's private `prepareSync`
adapter and Drizzle logger immediately before execution, including statements
prepared before restore. Preparation also needs a check because SQLite may apply
PRAGMAs there. The public raw connection and `$client` expose only an allowlisted
synchronous facade. Raw batches always require admission; unknown SQL, WITH,
PRAGMA and semicolon-bearing reads are conservative. The logger never prints SQL
or parameters. Internal session access/restore authority outside the engine is
lint-restricted. This is an application consistency boundary, not a security SQL
parser or authorization mechanism. Changing Drizzle/Expo needs adapter regression
review; contract tests exercise the installed Expo driver with native stand-ins.

**Tradeoff.** Ordinary admission resumes immediately after SQL commits. Existing
post-commit housekeeping can repair/search/schedule using ordinary queries, and
new intents can write; file maintenance remains held until restore finishes.
This does not make every housekeeping step atomic or exclude all clinical writes
throughout housekeeping. Tokens are in memory: a JS restart destroys old editors,
so this mechanism is not a persisted revision/conflict protocol.

Every `Autosave` captures an immutable generation and holds an async writer lease
through acknowledgement. A stale failure retains its latest pending value and
does not schedule automatic retry into the new dataset. `AutosaveScope` checks
before/after flush and before navigation/actions. The always-on removal hook lets
the user explicitly close a stale form without flushing it; it does not silently
delete a restored draft. This covers scheduler writes, not arbitrary manual query
callbacks or all draft comparison/load/discard handlers.

Note and kardex editors opt into `EditGate`'s retained initial seed and pass the
original generation to draft writes, publication, discard and order queries.
They remain mounted after same-ID or missing-record replacement: local input is
available for review/copy, save is disabled, and confirmed stale-note cancellation
abandons only local state. Existing-record voice handoffs/recovery/delete dialogs
also carry the original token and a lease across persistence. Old confirmation
callbacks reject before touching restored metadata. No new route, dependency,
permission, migration or archive/key scheme is introduced.

Other manual forms and async queries that do not carry an immutable token remain
follow-up work. Current UI retention is not crash recovery, a recovery export or
a guarantee that every editor survives every live-query refresh. Draft-note and
quick-capture stopped voices still need durable journals before acknowledgement.
Native navigation/SQLite timing, process death, power loss, low storage and phone
acceptance remain separate from migrated-SQLite and mounted-handler witnesses.

## Atomic derived-data repairs (0.11.22)

**Problem.** Post-commit restore housekeeping permits ordinary edits. Search
rebuilds previously awaited row and related-name snapshots before entering their
write transaction. A newer acknowledged edit could then lose its search index.
Lab reflagging similarly applied an older value/range verdict to a corrected
result. Legacy note-history backfill checked and inserted across awaits: parallel
passes inserted duplicate baselines, and a later failure left earlier inserts.

**Decision.** Each of the twelve feature search rebuilds reads its rows and any
related-name maps through the same synchronous transaction that writes its index.
Lab reflagging reads/calculates/writes the entire pass in one transaction. Legacy
history reads notes, checks existing versions and inserts missing baselines in
one transaction. Use `.all()`, `.get()` and `.run()` with no async callback. A later
SQL failure rolls back the complete lab/history pass. Version settings and audit
records still follow successful repair; a marker-write failure can safely retry
the idempotent pass. Clinical values, edit timestamps, baseline semantics and
existing history are unchanged. No index normalization/version, migration,
dependency, UI or archive scheme changes.

**Tradeoff.** A synchronous repair blocks competing JS work while it runs. Search
already used synchronous write transactions; lab/history now keep their entire
read/write unit together. This favors consistent records over yielding between
rows. Large-dataset duration and phone responsiveness are not measured here;
if those need batching, each batch must freshly read and conditionally update
its own current rows, with a separately designed completion marker.

Real migrated SQLite witnesses schedule a genuine edit immediately after a
SELECT finishes. They replace no SQL results: the old awaited implementation
lets that edit run before stale writes; the new transaction completes first.
They cover all twelve rebuild entry points, five related-name paths, a corrected
lab value, concurrent baseline repair, and later lab/history SQL failures.
All 21 witnesses failed on pinned previous source. This is deterministic JS/SQL
interleaving evidence, not injected native restore contention. Transactions are
per feature/pass, not one atomic transaction over all restore housekeeping.
Other manual/draft intent fencing and durable capture voice remain open.

## Explicit patient workspace renewal (0.11.23)

An old patient root keeps its Scope generation after restore. That prevents old
header actions from writing but previously made new editing inaccessible; direct
URL-tab flush could discard unregistered manual input. The root now retains its
last non-stale patient rows, even when the restored database omits the id. Loading,
error and empty roots also expose the stale-only recovery action.

Renewal is an explicit local-input closure, never automatic on a clean SaveGroup.
The user may review/copy before confirming. Each dialog owns a unique token and
captures the current replacement generation. Confirmation checks token, mount,
focus and navigator identity, then abandons only the old Scope and dispatches a
REPLACE with its source route and target navigator keys. The installed router
supports forwarding that action through the always-on removal guard. A newly
created route captures a fresh intent; every old saver/callback remains old.
Global queued URL replacement without source ownership and keyed guard remount
inside the retained route were rejected. Native guard replay remains an acceptance
gate separate from mocked navigation tests.

URL-tab transitions now use canLeave's pre/post-flush checks. Scoped actions hold
withDatasetWrite through all awaited work, so restore cannot erase an admitted
manual action. Vital save/delete and diagnosis add/correct/status/delete retain
immutable tokens. Diagnosis add uses latest input refs and a synchronous submission
guard. The existing PromptModal gains an optional pending state; diagnosis correction
retains text until actual acknowledgment and keeps it on failure.

Tradeoff: explicit renewal closes local old input after confirmation rather than
automatically merging unrelated datasets. A long admitted action postpones restore.
These tokens and retained forms are process-local, not durable drafts or permanent
history. Other manual callbacks still need fencing. No schema, route, dependency,
permission, clinical rule or archive/key scheme change.

## Descendant intent inheritance and manual publication (0.11.24)

A retained patient Scope owns its original generation. Previously a descendant
mounted after restore captured the current generation independently. That gave an
old screen fresh write authority. Also, a clean Autosave flush returned immediately,
letting manual task/consult publication modify a restored draft with the same id
and revision. Delayed comparison/load/adopt callbacks could discard local input.

The Scope exposes its immutable generation. `useDatasetIntent` captures an explicit
token first, otherwise the enclosing Scope token, otherwise the current generation
for an independent new intent. It never rebases on later props or context updates.
AutosaveField, task quick-add, consult request and schedule savers receive this
token explicitly. Their manual actions acquire write admission before flush,
publication, comparison, load/adopt/discard, cancellation or reset, and retain it
through acknowledgment. Schedule opening and reminder retry use the same boundary.

Order status/deletion, task completion/Undo, consult request/cancellation, patient
star/contact deletion, imaging/panel deletion and media capture/deletion carry the
original token. Undo remains bound after its originating row unmounts. Photo/lab
capture admission spans the native picker, file staging and metadata acknowledgment;
the existing file-work lease still independently protects file maintenance.

No extra navigation guard, route or normal-path confirmation was added. A fresh
Scope deliberately captures new authority; explicit patient renewal remains the
way out of an old root. The tradeoff is that long admitted native actions postpone
restore. Tokens and retained input remain process-local, not crash recovery.

Actual handler witnesses import real migrated SQLite with unchanged ids/revisions;
navigation/native stand-ins establish no device behavior. Follow-up card actions,
note-card pin/delete, media viewer edits, lab entry and remaining unscoped forms
still need separate fencing. This patch does not make every clinical workflow safe
across restore. No schema, dependency, permission, formula or archive/key change.

## Note, follow-up, viewer and lab-entry intent (0.11.25)

NoteCard pin/unpin and final nested deletion inherit the original screen intent.
The lease spans the complete query promise, including note history and audit.
FollowUpCard.perform uses the same token for completion, postponement, status,
deletion, reminder retry and native dialing. Its existing completion prompt stays
busy through native reminder acknowledgment and keeps text on failure.

The media viewer fences caption publication, deletion and native sharing. Sharing
holds admission until the native sheet returns; this establishes no delivery.
Caption publication closes its actual prompt only after acknowledgment. A synchronous
busy ref prevents duplicate submit/delayed cancellation before React commits state.
Failure retains typed text, and every asynchronous button failure is caught.

Lab entry opts into EditGate retention and passes its original generation into
creation, updates and native clipboard reads. A restored missing panel cannot
unmount an old raw form or turn it into a new-panel creation. Save/Paste mutexes
prevent duplicate publication and early Save while native clipboard content is
pending. Paste merges into current local rows; unrelated edits made during the
native read survive. Existing inputs lock during Save acknowledgment. Parsing,
reference ranges, flags and photo-panel source semantics are unchanged.

No additional dialog, route, removal guard, dependency, schema, clinical formula
or backup/key scheme. This uses existing boundaries, not a new framework. Manual
raw forms and process-local captions/outcomes are not crash recovery. Unscoped
patient/admission/follow-up/consult-answer forms and durable draft/capture stopped
voices remain separately tracked; this does not fence every clinical workflow.

## Form ownership before loading and manual acknowledgment (0.11.26)

Patient, admission/edit/discharge, follow-up and consult-answer gates capture
their immutable dataset intent before the first read. The original token is
passed into each keyed editor and its Autosave constructor. A replacement while
loading cannot grant a late editor fresh authority. Loaded raw input stays mounted,
including patient edits when the restored archive omits the patient. Explicit
load/reset keeps the gate's token; it cannot renew an old route implicitly.

Manual publication, comparison, adoption, confirmed load/discard and mistaken
episode deletion hold `withDatasetWrite` through final acknowledgment. Patient
duplicate confirmation reacquires the same original token when answered later.
An untouched or already-saved draft still needs admission: a clean flush does
not establish ownership. Consult publication keeps the existing always-on leave
guard busy until its query acknowledges, then permits navigation.

Companion entry uses the same intent, a synchronous submission ref and latest raw
fields. Typing and Save in one event turn does not miss the last value; repeated
Save cannot insert twice. Inputs/cancel remain locked through acknowledgment and
SQL failure retains text for retry. Contact insertion checks patient liveness
inside its synchronous transaction, including direct query callers.

Inline doctor/place creation carries the admission form's token. The existing
generic picker catches a rejected creation, retains its query and exposes the
usual error feedback. A synchronous ref suppresses duplicate creation and locks
selection, close and typing until acknowledgment. No new normal-path dialog,
navigation guard, schema, dependency, permission, clinical rule or archive scheme.

These contracts preserve mounted intent; they are not crash recovery for manual
contact/lab raw input or durable stopped-voice publication in capture/note drafts.
Physical-device timing, interruptions, large records and broader product acceptance
remain separate gates. Replacing the framework would not supply this ownership
protocol automatically.

## Shift deck, raw occasions and truthful message history (0.11.29)

The active shift projection now joins its next open task in the same SQLite
statement as the pinned encounter and membership. A real task join makes task
updates observable by `useLive`; standing tasks and the pinned encounter qualify,
while another encounter or shift does not. The Today deck shows four patients,
with inline search/expansion reaching every member. The shift page uses the same
brief: identity, location, admission/duration, impression, important note and next
task. Task and record links open their exact destinations. Handoff editors are
collapsed until requested. Filtering hides keyed rows instead of unmounting their
pending autosavers. Reordering flushes the one Scope, compares the complete live
membership list, and writes a validated permutation in one synchronous transaction.
Accessible up/down controls are deliberately used instead of a new drag dependency.

An occasion editor is a raw document before it is a scheduled date. Additive
migration 0021 stores versioned exact fields, immutable initial/base values,
revision and publication id in `occasion_form_drafts`. Incomplete dates and
messages autosave without changing the occasion or Android notification. Explicit
publication validates the current raw fields, compares the original occasion,
updates/creates it and retires the draft atomically. Replay returns the same
publication. Native scheduling follows the commit; its failure is a pending
reminder with feedback/retry, never a reason to duplicate the occasion. Raw save,
comparison, adoption, discard and delayed confirmations keep the original dataset
generation. The route has one always-on Scope guard. Successful database
acknowledgment is durable; the last unacknowledged debounce interval is not.

Android alerts permit only three buttons. Message handover therefore uses a
single sheet exposing each configured channel and copy, rather than an alert
which silently loses a channel. Validate the live doctor/occasion and contact
snapshot before opening. A failed opening creates no history. After successful
handover, SQL retry records the same prepared message without reopening the
external app. Only explicit owner confirmation changes `ready` to `sent`, once,
and a newer prepared message does not hide the last confirmed sent time. History
is collapsed by default with incremental access to all rows, including messages
whose occasion was subsequently deleted. External opening is not delivery.

Jalali input accepts explicit slash/dash date syntax and folded Persian/Arabic
digits, with consistent separators and integer/calendar validation. Invalid or
unsupported stored dates remain visible as invalid input rather than rolling
over, disappearing or crashing an editor. Annual recurrence preserves Jalali
month/day; Esfand 30 falls on Esfand 29 in a non-leap year. Lunar occasions default
to a one-off date; no lunar-to-solar annual automation is implied. Independent ICU
boundary comparisons cover Jalali 1300–1500. This is a tested practical range,
not a claim of agreement between all calendar algorithms forever.

No route, permission, framework or clinical rule is added. The archive/key
schemes are unchanged; old archives import without the new table, current ones
retain its raw drafts. Two compatible transitive patches update shell-quote and
source-map-js; remaining advisory exposure is recorded separately. Native
upgrade, heavy-record navigation, process interruption and physical-phone gates
must be evaluated independently from SQLite/React handler tests.

## Native navigation ownership and shift density (0.11.30)

An Android permission/scheduling promise can resolve after a newer route has
opened. Dataset admission does not make a global router.back belong to the
original form. The occasion editor checks its originating navigation's isFocused
before closing after publication/discard; an unfocused completed editor remains
read-only and closes explicitly when revisited, without publishing again.
The navigation guard remains always on. Native acceptance exposed this race;
a deferred-reminder component witness fails before and passes after the change.

The shift and round routes already have an inset native Stack header. Their
Screen omits the redundant top safe edge while keeping the automatic bottom
edge. Round/add-patient stay direct; bulk-add/end-shift move into one inline
options group. Presentation changes never remount handoff editors or their Scope.
This is local to the header-hosted routes: tab roots and headerless modals still
need their top inset. No global safe-area heuristic or navigation layer was added.

## Durable quick capture and original inbox intent (0.11.31)

Quick capture reuses the existing recording journal rather than a second media
pipeline. The original CaptureWriter owns one parent and keeps its dataset token.
It acknowledges the current text/patient before reserving a recording job; that
job commits before native fingerprint/copy. Capture kind, attachment/checksum and
the saved journal state publish in one synchronous transaction. Pending
copying/ready/discarding jobs prevent empty cleanup and filing. Recovery from a
verified ready copy does not require the recorder cache; a filed capture cannot
accept a new recording. This supersedes the earlier process-local capture voice
path. Note-draft voice still needs its own revision/publication target contract.

Capture's recorder and text remain in one always-on AutosaveScope. The recorder
callback flushes text only, never its own whole SaveGroup, and flushes newer
typing after native copying before acknowledging a close. Original dataset
admission spans the native waits; originating navigation focus owns delayed
closes. All inbox cards, patient choices and recovery actions inherit the
generation captured before their parent reads, including late mounted children.
Delayed trash confirmations keep that same token. Picker failures retain the
choice and suppress duplicates; filing acknowledgment cannot open a route over
a newer screen. Stale forms retain their text and original patient label. An
explicit failure-only action opens a fresh inbox; it never silently renews the
authority of an old editing intent.

The durable boundary starts after initial capture/field SQL and journal
reservation succeed. Active or unconfirmed recording, failed initial SQL and
pre-journal interruption are separate gaps. No migration, dependency, route,
permission, clinical rule or archive/key scheme changes here.

## Durable new-note draft voices (0.11.32)

The new note's draft now uses the same recording journal as published records
and quick capture. `note_draft` is an internal voice-only parent, resolved to a
live new draft and its live patient. Drizzle's existing text column needs no
migration. The prior `stageRecording` WeakMap path has no remaining consumer and
is removed; it was process-local staging, not crash recovery.

Canonical metadata belongs to `attachments`, not the autosaved draft's full-shape
legacy voices JSON. Otherwise recovery would append a voice and the mounted text
writer would silently overwrite it with its older array. Existing JSON voices
remain readable and publishable. The recorder callback persists latest text both
before reservation and after verified copying while holding original dataset
admission; it flushes only that text saver, never the group containing itself.

Pending copying/ready/discarding jobs protect their original draft from
publication, retirement and retargeting. Saved draft voices stay out of the
clinical gallery. Explicit publication validates them and moves the same rows,
unchanged file/hash/time, with note/version creation and soft draft retirement
in one synchronous transaction. Failed movement rolls back the whole operation.

Final submission briefly disables editing without unmounting the recorder/Scope;
ordinary recording still permits typing. Late acknowledgment cannot edit or
republish the retired draft, nor navigate over another route. Completed rendering
keeps the native header title and right-slot presence stable. Generic cross-editor
text conflicts, active/pre-journal recording loss and physical/power/low-space
acceptance remain separate work. Evidence and tradeoffs: validation-0.11.32.md.

## Native header ancestry on completion (0.11.33)

Header stability includes mounted ancestry, not just identical title/right-slot
options. Review of the native 0.11.32 crash found that changing `Screen` from
scrolling to plain remounted `ScreenOptions` and rewrote the header during Back.
The completed note retains its scroll host. Real screen/header regression checks
cover publication and discard; no global navigation abstraction or editor rewrite
was added. Keep this ancestry stable in other completion flows too. Native and
source evidence have separate checkpoints in validation-0.11.33.md.

The 0.11.33 native retest still crashed: the header correction did not resolve
the native parent problem. The editor's layout-only Column also changed from
flattenable to a concrete stacking parent when `pointerEvents` became `none`
during saving. Android retains outgoing child parents during transitions.
In 0.11.34 both editable and completed branches explicitly keep that same
Column `collapsable={false}`. This retains one native parent throughout idle,
pending, failed/retry and completed states without weakening input freeze.
Real Column/View regression checks protect the contract; native acceptance is
separate evidence in validation-0.11.34.md. Do not disable flattening globally.

## Raw manual lab drafts (0.11.35)

Additive migration0022 stores an unpublished versioned raw form separately from
lab panels/values. It includes ordered rows, hidden per-value notes, incomplete
date/clock text, preset/name state and the pending reference-range editor session.
One combined SQL snapshot resolves identity, existing panel/values, draft and
initial encounter; all joined tables are observed. Opening an untouched form
creates nothing. Invalid raw input is recoverable without becoming a result.

Draft revisions guard stale editors. Publication validates stored raw fields,
compares canonical live clinical data, checks parent/encounter ownership, writes
the panel/values and retires/links the draft in one synchronous transaction.
The original admission stays captured even if closed; a newer current admission
does not silently retarget historical work. Existing source, encounter, value
notes and unchanged timestamp seconds/milliseconds survive editing. The existing
replace-all behavior soft-retains old values; it does not preserve their live ids.

One AutosaveScope and original dataset token span drafts, clipboard waits, manual
publication and delayed dialogs. Latest-event refs prevent stale publication.
The same Screen/header/native Column survive submission and completed states;
late acknowledgment closes only the focused originating route. Failure retains
input. Compare shows current clinical data alongside the persisted raw draft;
explicit keep-mine rechecks both before whole-panel rebase. No automatic merge.

**Rejected: saving partial clinical rows or trusting the widget's last valid Date.**
Both can turn incomplete/invalid visible input into apparently valid results.
The feature-local codec/table/hook reuse existing form contracts rather than a
new general form framework. Backup table discovery includes drafts and clears
them on older table-absent dataset replacement; the archive/key formats stay
unchanged. Software witnesses and native evidence are recorded separately in
validation-0.11.35.md. Other raw forms and physical/power/performance gates remain.

Native lab acceptance found the footer is obscured by the IME. A compact stable
header publication/Close slot uses the same action as the footer, following the
note editor; title/slot presence never change during submission or completion.
Clipboard additionally captures latest rows before native retrieval and compares
arrival fields before applying paste lines. Newer manual values/clears, renamed/
removed rows and new typed values are preserved; unrelated typing stays enabled.
This local comparison avoids a silent overwrite without freezing every field
or adding a general merge framework. Rows are updated immutably; reference
identity within this one native wait also protects a user retyping the same
baseline value. Do not replace this with value equality or mutate rows in place.
There is no persisted per-keystroke intent history.

## Reversible image editing (0.11.36)

The viewer opens one editor directly: pen, translucent highlight, arrow, typed
Persian/English text, crop, quarter-turn rotation, mark removal and undo/redo.
No image server, new dependency or alternate gallery is involved. An immutable
2400px working JPEG provides coordinates; the retained original and thumbnail
are never overwritten. Default original retention remains `always`. The native
picker no longer crops before import, which previously made the cropped result
masquerade as the original. Previously discarded/cropped originals cannot be
reconstructed. New copies verify size and SHA-256 before attachment publication.

Additive migration0023 adds attachment edit body/revision/original MIME and two
tables: unpublished `image_edit_drafts` and immutable `image_edit_versions`.
Versioned strict documents keep physical source-pixel coordinates, source path,
dimensions, crop, rotation and bounded marks. Raw pending text, including spaces,
newlines and incomplete text, belongs to the draft. The codec has one symmetric
2M-character image limit, 200 marks/20K points and a bounded pending-text allowance.
Corrupt/future documents produce an error; they are not silently reset.

One AutosaveScope and captured dataset generation span pointer events, text,
background/leave flush, delayed dialogs and manual publication. Latest refs
precede React state. Draft revision and frozen source/published basis guard
concurrent edits. Publication atomically inserts the previous baseline and new
version, updates the attachment, and retires the draft. Compare exposes the
current image/raw text before an explicit choice; both branches are retained on
a recoverable shelf, and a changing comparison is refused. Deleted clinical
parents cannot receive publication. Completed/unfocused editors remain readable;
late acknowledgment cannot pop a newer route. The native header and form parent
remain mounted through submission. A stale dataset can only be reviewed/copied
or explicitly closed, never rebound to fresh write authority.

One SVG scene renders editor, thumbnail, viewer and share output with explicit
crop clipping and rotation. Text uses Android's shaped/wrapped TSpan path with
the bundled Persian font. Repeated cached images need a native onLoad event:
`with-svg-image-ready` patches exactly react-native-svg 15.15.4 during prebuild,
once per source, failing closed on source/version drift. Its contract test runs
in root `test:workflow`. Review/remove the patch on an upstream update; never
replace readiness with an elapsed timer. No npm/native dependency was added.

Pointer coordinates include the final release event, not only move events;
otherwise a native swipe truncates pen/highlight strokes and arrow targets.
The source-coordinate start is captured at touch-down, before pan activation
can advance to a later sample. Pan retains a small movement threshold; a separate
pen/highlight tap leaves a dot only when pan fails, through Exclusive(pan, tap).
Setting minDistance(0) alone did not activate a stationary native tap. Tap and
pan keep separate source-coordinate intents, so pan finalization cannot discard
the dot start. An initial letterbox touch or a resize invalidates either intent.
Erase tests distance to line segments, including sparse paths. Autosave status
keeps one mounted row so its text cannot resize the canvas midway through a
stroke. A real viewport resize stops the pointer, retaining accepted points.

Sharing explicitly renders a PNG with a maximum 2400px long edge. The invisible
render host is at most 240dp, avoiding density-amplified bitmap allocation;
toDataURL receives the physical output dimensions. Native load acknowledgment
precedes capture. Complete chunks/IEND, dimensions and exact cache readback are
checked before sharing. Originals use their own MIME rather than the JPEG preview
MIME. Share derivatives live only in cache; clinical backups include original
files, drafts and versions through existing table/media discovery. Old backups
clear absent new tables and apply SQL defaults without changing MEDOSBAK/keys.

History lists project only id/revision/date, including when they refresh during
autosave. A selected body is read by id and matching attachment/readable state
inside the original dataset admission, then decoded/adopted. Loading every saved
document upfront would make permanent history a growing editor-memory cost.
The history itself is never pruned to improve performance.

This is not a durable photo-import journal: a killed import or failed attachment
SQL can leave copied orphan files, and a multi-image import may commit partially.
Do not sweep those files to hide failure. Active pointer events before an acknowledged
draft write are also not crash-durable. Native rendering/export, physical A52s,
power/space pressure and full product acceptance remain distinct gates. Record
actual artifact and device evidence in validation-0.11.36.md.

## Companion raw details and remaining manual doctor forms (0.11.37)

These forms keep their publication/Close action in a stable header slot as well
as the existing footer. An IME-open native trial covered footer Save and the
underlying UI-dump coordinates typed a keypad digit. Both entry points call one
handler; neither creates a second writer or route. Header slot/title, scrolling
host and noncollapsible native parent remain mounted throughout acknowledgment
and Close. Software slot witnesses do not replace rebuilt native acceptance.

`contact_form_drafts` is additive migration0024. A partial unique index permits
one open companion draft per patient; published contacts remain independent.
The strict v1 document preserves phone/name/relation/notes exactly, including
incomplete numbers and whitespace. Untouched forms create nothing. Autosave
uses the existing quiet interval/ceiling, background flush and one always-on
AutosaveScope. Its state describes a raw draft, never a published contact.

Saving a contact checks the live parent, validates the visible number, inserts
the contact and retires the draft in one synchronous transaction. Its revision
and committedContactId make replay return the original contact without new
rows or timestamps. Draft saving on a soft-deleted patient is permitted to
preserve input; publication is refused. Unknown documents are readable as raw
bytes, with generic errors, and cannot be silently replaced with a blank form.

One query reads parent/draft together; the gate retains the first seed through
read failure, deletion and dataset replacement. All saves, comparisons,
loads, resolutions and delayed confirmations carry the original generation.
Compare presents the saved raw branch. Keep and Load require the same observed
draft before replacing a branch; a third write requires another review.
Discard soft-retires only the acknowledged draft. The same scroll host,
non-collapsible native parent and header stay mounted during submission and
completion. An unfocused acknowledgment cannot Back a newer route; completion
offers explicit Close. Stale Close requires reviewing/copying old input first.

The doctor directory/profile/rating forms now use a feature-local manual
submission helper for original intent, retained seeds, synchronous latest and
acting refs, focused acknowledgment and readable completion. It is explicitly
**not** raw crash recovery. Directory/profile edits compare the original
editable basis and write only locally changed fields; same-field conflicts are
refused, while unrelated flags/tags/text/coordinates survive. Specialty,
subspecialty and their displayed text form one conflict group. Profile upsert
and rating append check the live doctor in a synchronous transaction. Profile
date text is controlled and validated from its current raw value.

Imported photo attachments now persist the checksum and original MIME returned
by storage; earlier rows with null metadata are not guessed or rewritten.
Custom lab units use the existing raw lab document, with Latin digits and no
conversion. Remove is independent of an unreadable/H/L marker. Every flowsheet
cell and trend-history row shows its recorded unit (or missing-unit label),
while existing axis grouping remains unchanged.

Doctor/profile/rating and photo-caption/imaging raw crash recovery, durable
multi-photo import/journal and safe orphan inventory remain open. This release
does not certify phone hardware, power/low-space behavior or a 24-hour heavy
shift. Keep bounded native acceptance separate from software tests.

## Lab unit labels and clipboard references (0.11.38)

`sameLabUnitLabel` compares labels after outer trimming only. Prefix case is
significant; no case folding, unit alias or numeric conversion is inferred.
The existing latest-labelled-unit trend policy remains, with differently
labelled values excluded and unlabelled assumptions still explicitly counted.

Clipboard values and explicit units are one input. For an existing row, a new
explicit unit replaces the old label and clears both old reference bounds when
the labels differ. A pasted value without a unit retains the existing unit and
range. For a newly inserted analyte, a preset range is used only if the effective
unit matches that preset's unit; a differing explicit unit has no guessed bounds
or normal/abnormal classification. Same-unit pastes keep existing recorded bounds.
Intervening local edits during the awaited clipboard read remain protected.

The existing acknowledgment briefly counts ranges not applied; there is no new
dialog workflow or automatic conversion. Raw recovery and atomic publication use
the existing lab form contract. Legacy stored rows are not retrospectively
corrected: their original units cannot be recovered by guessing.

## Remaining doctor, imaging and caption raw forms (0.11.39)

Migration0025 adds three raw form stores, separate from published records:
`doctor_form_drafts` (directory/profile/rating), `imaging_form_drafts`, and
`attachment_caption_drafts`. The versioned strict codecs retain exact text,
including whitespace, incomplete Jalali dates and clocks. Unknown versions
remain readable/copyable diagnostic bytes and cannot be replaced with a blank
editor. Existing clinical records are not rewritten during migration.

Each editor captures its dataset before loading, retains its first seed through
read failures or deletion, and joins its parent's single AutosaveScope. Leaving
or backgrounding flushes raw input. Database acknowledgment is the durability
boundary; typing before that acknowledgment is not crash or power-loss evidence.
Publication validates the live owner and original encounter, then commits the
record and soft draft retirement in one synchronous transaction. Repeated
acknowledgment uses the stored destination instead of creating another record.

Directory/profile and imaging edits preserve untouched fields and exact legacy
timestamps. Changed fields compare against the original basis. A conflict offers
explicit review, Load or Keep mine; confirming either rechecks the shown raw and
published version. The current writer keeps autosaving after a successful rebase.
Delayed dialogs retain the original dataset and mounted route. A late successful
publication cannot Back a newer screen. Headers, scroll hosts and native stacking
parents stay mounted through completion. Caption recovery uses the existing
viewer dialog, with a bounded scroll host for large fonts and failure controls.

## Atomic recoverable photo batches (0.11.39)

`photo_import_batches` is an operation journal, not a second clinical timeline.
Before native copies, it records the selected inputs, immutable destination,
capture time, source paths and original encounter for a photo-only lab panel.
All selected sources are preserved before rendering derivatives. Every copy
attempt owns a fresh path and records a SHA-256/length fingerprint before copying;
same-size changed files are rejected, not treated as successful copies. Partial
files, sources and prior attempts are retained on failure. Derivatives release
their native manipulation objects even when rendering fails.

After verifying all source/working/thumbnail bytes, one synchronous transaction
publishes every attachment, its optional lab panel, capture kind and saved journal
acknowledgment. There is no empty panel or partially published image batch.
Retry verifies copied bytes and the immutable owner; it does not need an expired
picker URI when its source copy is already valid. Saved replay verifies the
existing attachments without resurrecting deleted records. Pending photo jobs
also prevent capture filing, owner reassignment and empty-capture cleanup.

Recovery appears only for unfinished jobs on the existing inbox/media/lab/imaging
screens. It requires an explicit Retry or confirmed soft discard; startup does
not publish photos automatically. The original dataset and file lease span the
picker, copies, verification and acknowledgment. Old held confirmations cannot
act after their originating recovery component unmounts.

The existing backup screen offers an explicit read-only file inventory. It
counts referenced, unknown/unreferenced and missing paths while retaining trash,
draft voices, recording/call journals and every photo attempt. Unknown metadata
fails closed. It neither deletes files nor claims that an attempted-but-not-yet-
copied path is a lost clinical image. Originals copied for recovery remain
protected even when the gallery's keep-original preference is off; safe storage
reclamation is a separate policy, not an automatic sweep. Path ownership checks
select only matching ids, avoiding loading large note/image bodies into JS for
each copy. The obsolete non-journal photo-storage path is removed.

No backup format, dependency, permission, route or clinical formula changes.
Native/device acceptance and the remaining raw-form/product gates belong in the
execution ledger and validation record; these source contracts do not close them.

## Raw vitals and inline editor ownership (0.11.40)

Migration0026 adds `vital_form_drafts`, separate from clinical measurements. A
strict version1 codec stores exact raw strings, date/clock/open-picker state,
initial fields, sub-minute timestamp, original encounter and clinical basis.
Invalid/incomplete input can be acknowledged as raw without creating a clinical
number. One combined read supplies the first seed; refresh does not reset input.
New publication uses the original encounter, including null. Updating preserves
untouched fields/whitespace; BP is one pair, not two independently merged numbers.
Atomic clinical publication plus draft retirement supports replay after a late
acknowledgment. A deleted owner is never revived. Opening a date picker alone
does not rewrite measurement time during rebase.

The inline editor joins the patient screen's existing AutosaveScope and original
dataset intent. Switching/Close flushes raw input before replacing the seed;
failed acknowledgment leaves the editor intact. No competing removal guard or
new route is added. Compare/Load/Keep/discard recheck the shown snapshot and CAS
revision under the original dataset admission. Keep resumes autosave; an old
confirmation cannot affect a replacement dataset. Publication is above the long
form, with a stable native parent. Source/component checks do not establish native
IME/Back/process-death acceptance; that belongs in the exact APK validation record.

## Bounded clinical timeline (0.11.41)

The timeline is a projection, never a second clinical events table. Each source
reads at most41 candidates after kind/cursor filtering and sorts by clinical
event time then binary event id. Admission and discharge are separate sources;
limiting admission history cannot select the latest discharge reliably. Consult
requests and responses have separate event IDs and point to the same original
record. A consult with no request timestamp is labelled as a registration. A
date-only admission retains its sorting time and renders without a visible clock.
Unknown imaging dates remain unknown.
The global merge shows40 events, with an explicit older/newer boundary. A newer
insert does not shift an older page as it would with OFFSET. Returning to newer
pages reads current data; this is not a frozen whole-history snapshot across edits.

SQL projects only ids/time/type and short title/summary text, not full notes or
reports. Only visible lab panels hydrate; a windowed query returns at most six
short values each, prioritizing critical/flagged results then missing numeric
projections. It retains unit labels, complete result counts and a truncation
marker; truncated numeric text is never reparsed as a complete value. Preview
counts do not claim a panel is normal or clinically reviewed. The record itself
is unchanged and opens directly through its existing route.

One patient scroll/native-header host remains mounted. Filters/pages replace
only the read-only timeline child and use the host's optional scroll ref. The
patient's original AutosaveScope must acknowledge other fields before navigation;
dataset/focus/mount/duplicate checks also apply after that await. A failed source
retains good rows and labels the page partial; it cannot authorize skipping to
older events. Invalid persisted dates are a read error, not a render exception.

`tablesOf` walks the select's SQL tree as well as its original FROM/join config,
so windowed projections, predicate subqueries and unions remain reactive. Virtual
projection aliases are excluded; a real table with the same name remains watched.
The Drizzle metadata contract is pinned by tests. SQLite/component checks with
2,000 long notes and360 tied events establish bounds/order/handlers, not native
phone throughput, power recovery or whole-shift clinical acceptance.

## Recorded glucose units (0.11.42)

Migration0027 adds nullable `vitals.blood_sugar_unit`; existing values remain
unknown. The existing numeric column is untouched. SQLite retains fractional
observations, pinned against the real query and independent native .41 archive.
New glucose entries require an explicit mg/dL or mmol/L selection in the same
inline editor. There is no inferred default, conversion or clinical range.
Known units form separate charts; unknown/invalid units stay visible on records
and are never joined into a glucose line.

Raw document version2 includes the selected unit. Version1 decodes without
guessing or changing exact number/date/text input; stored bodies are not eagerly
rewritten. An unchanged legacy value keeps its unknown unit during unrelated
edits. Editing that raw value requires explicit unit confirmation. Glucose/unit
is one observation for three-way conflict detection and explicit Keep mine;
neither operation combines another writer's number with the local unit.
Canonical codec shapes, not insertion order of object keys, define the original
draft basis. The unused older patch builder is removed; the persisted publisher
remains the sole edit path. Backup format and passphrase schemes are unchanged.

Generic chart ticks also have a bounded generation/progress check: floating-point
addition can stop advancing even for finite values. Axis labels retain the tick's
fraction instead of rounding nearby values to identical integers or zeroes.
Invalid dates/values/reference bounds and a nonfinite/collapsed drawing domain
render an unavailable caption without emitting invalid SVG coordinates. Recorded
observations remain intact. Source/rendered tests do not establish native device
throughput or close the earlier unrelated pressure ANR.

## Trash restores (0.11.43)

The trash keeps the existing patient/note/capture sections. Each initial query
reads51 candidates and displays50, ordered by deletion time and binary id. More
explicitly widens only that section; it is not proof of native performance for
an arbitrarily expanded list. Read failure retains cached rows with retry but
cannot assert emptiness/current counts or authorize restore. Initial loading
is distinct from an empty result. No second trash data model or new route exists.

The screen's original dataset intent holds write admission through SQL, audit
and reminder acknowledgment. A ref blocks same-turn duplicate presses. A restored
dataset requires an explicit current view, never implicit rebasing. Read-only
cached rows remain visible; late failures do not open dialogs over another route.

Restore queries read and compare the exact shown deleted row in one synchronous
transaction. They refuse a missing/alive/changed row, including changed fields
with an unchanged timestamp. Patient revival and authoritative episode status
commit together. A note retains its original live patient and encounter. A
capture retains its original patient and live filed destination; restoring it
never creates or revives a note/task. No files are moved or rewritten. Separately
deleted children remain deleted. Successful actions use the existing audit path;
native reminder repair remains a subsequent step under the same write admission.

## Kardex action ownership (0.11.47)

A current-card status change or deletion acknowledges the exact Order shown when
the button or confirmation opened. Comparing only `updatedAt` is insufficient:
another edit can have the same timestamp. All scalar columns and Date milliseconds
must match, before even an identical target status is treated as a no-op.
The synchronous transaction also requires a live patient and a live matching
encounter. Current cards pass their patient scope: an old episode's unchanged
stopped order cannot be deleted after a new episode opens, even before the60ms
live-query refresh. Standing orders retain null encounter ownership. An explicit
historical correction does not implicitly require the active episode.

The original dataset token encloses the action. Same-turn presses use a ref lock;
held callbacks check mount, focus and the latest read acknowledgment. Cached cards
stay readable after read failure with retry, but cannot authorize a mutation.
Status/deletion and their id-only audit commit together with `auditInTransaction`.
Failure to insert that audit rolls back the mutation. The older asynchronous
best-effort `audit()` contract is unchanged; never call it inside a synchronous
transaction. Neither id-only audit nor soft deletion is permanent clinical
correction history or an implemented order-trash restore.

The manual order editor retains its original route context and first order seed,
including when a live parent/order read becomes unavailable. It never pairs a
cached foreign order with a new patient's allergy banner. Edit publication compares
the original full order and refuses missing/deleted parents or orders. Current
fields use a synchronous latest-value ref; pending publication locks both field
callbacks and Cancel. A delayed acknowledgment closes only its focused originating
route, otherwise leaving an explicit completed Close. Native scroll/stacking
parents remain stable. An unknown start remains null during unrelated edits.

Prefix suggestions and prior-order prefilling have separate failure/retry paths.
Each selection keeps its own token: a later manual edit, newer selection, restore,
unmount, loss of context or focus makes the response inapplicable. Suggestions
are optional user-owned history, not dose validation or treatment advice.

As of .52, a new editor captures its original active encounter, including null,
in one watched patient/episode query before typing. It carries that context and
the originating dataset generation into the synchronous insertion transaction.
A later admission cannot redirect the order; a closed but live original episode
remains a valid historical association. Only null means no episode: even an
imported empty-string reference must pass the live ownership check for creation,
edit, status and deletion. Existing immediate callers may resolve context inside
insertion; an already-mounted editor must supply its original context.

The editor retains its last successful original-dataset allergy display across
replacement while ordinary same-dataset corrections remain live. It still needs
raw draft/CAS recovery, explicit conflict review and permanent correction history.
Do not call this manual editor autosave or process-death recovery. Frozen-source
software/native/archive boundaries are in `validation-0.11.52.md`.
As of .53, episode-specific order reads also distinguish explicit strings,
including an imported empty key, from null. The discharge preview includes the
requested episode and standing orders; null selects standing orders alone.
Discharge's bulk order update requires both that episode and its patient. An
inconsistent imported cross-patient link is retained unchanged rather than
ending another patient's order or repairing/moving it implicitly.

## Permanent clinical corrections and bounded recovery (0.11.56)

`clinical_versions` is an additive, immutable history table for patient fields,
companions, encounters, diagnoses, vitals, whole lab panels, imaging, orders,
consultations and follow-ups. Notes retain their existing separate version codec.
`db/clinical-history.ts` wraps a synchronous domain mutation inside its caller's
transaction. Exact before/after snapshots, required audit and any draft receipt
therefore commit or roll back together. Async callbacks and lazy thenables are
rejected; SQL still terminates with `.run()`, `.all()` or `.get()` inside the tx.
Do not bypass the wrapper when introducing another write to these records.

The version1 document preserves published fields, nullable values, text whitespace,
date-column metadata and every live lab value. It does not publish raw typing or
native reminder receipts. Equality excludes search/touch metadata and regenerated
lab child ids, so an unchanged clinical save does not grow history. Every actual
change receives a unique increasing per-record sequence, even in the same ms or
after clock rollback. History is not automatically pruned or soft-deleted.
Before typed reads, bounded SQL checks reject noncanonical imported booleans,
unsafe stored INTEGERs and dates outside JavaScript's exact Date range. Such rows stay
unchanged; history must not silently normalize or round them. REAL lab columns
retain SQLite's stored double alongside the original clinical text. SQLite
INTEGER affinity also legitimately stores REAL fractional glucose; that must
remain supported without rounding or a blanket integer-column restriction. This is a
typed clinical snapshot, not a byte-for-byte copy of SQLite's physical encoding.

An older record gets its actual prior baseline on the first meaningful mutation.
The baseline's recordedAt is the time it was retained, not a fabricated original
edit time. Existing history cannot reconstruct edits made before this feature.
Unknown/future/misowned bodies remain intact; decoding and UI clinical rendering
require matching kind, record and patient, including lab children. Unverified
bodies have an explicit raw-text view instead of being interpreted as a patient's
clinical facts. Original reference ids are retained; they do not assert what a
referenced doctor's name was at the historical time.

The existing timeline has one Corrections filter. It fetches at most21 short
metadata rows for a20-row keyset page and loads the full body only on expansion.
Lab before/after result lists each render at most20 rows. No new route, native
header, editor, dependency, permission, graph store or server is introduced.

The existing trash adds labs, imaging, vitals, orders, consults, diagnoses and
encounters. The backend hashes the full SQLite row and shown patient identity;
integers/reals retain their storage type and lossless text before hashing, rather
than rounding through JSON numbers. Restore compares the original token inside
the write transaction and requires live original patient/episode/note ownership.
Wrong-patient lab values or live encounter children reject recovery. Separately
deleted children/attachments are never revived. Restored encounters are always
historical/inactive: they cannot reopen an admission, change patient status,
complete/restart orders or replace the current encounter.

List/count SQL filters before pagination. Full-row basis reads use indexed
primary-key scalar lookups only after the bounded global page; count has no full
clinical payload projection. Seven additive encounter-owner indexes bound the
child-ownership probes. Sorting/counting short tombstone metadata can still scan
the clinical tables; this is not a measured device performance guarantee.

Trash confirmations retain the original screen generation, exact shown basis,
focus, mount, readable-result and single-attempt ownership. A delayed confirmation
cannot borrow a newly mounted child's dataset token. The outer dataset admission
encloses the entire action. Read failures keep rows visible with retry but do not
authorize restore. Parent recovery does not recover separately deleted children.

Authenticated SQL restore replaces clinical history with the archived dataset;
it does not replay ordinary mutation wrappers or merge two patients' histories.
An old archive without this table clears newer-dataset clinical versions. The
existing pre-restore safety copy remains the way back. Derived status/flag repairs
may then append explicit reconciliation history. Ordinary mutations still reject
a misowned lab value rather than copying it into another patient's history; .57
startup repair isolates that explicitly inconsistent panel without blocking healthy
records. Backup
format/KDF compatibility is unchanged. As of .58 contact/follow-up trash is
implemented below; other notebook trash and broader product/device acceptance
remain separate work.

## Lab ownership is a read boundary as well as a write boundary (0.11.57)

Foreign keys alone do not prove that a value and its panel belong to the same
patient. Shared correlated SQL identifies any live wrong-owner child. A mixed
panel's entire live result set is withheld from snapshot, flowsheet, trend and
timeline hydration: startup cannot safely recalculate and retain its whole
clinical snapshot, so its seemingly normal siblings may also carry stale flags.
The original SQL remains in backup and storage, with no guessed repair or history.

Reflag preflights ownership in its synchronous transaction and skips explicit
mixed-owner groups. All real SQL/history errors still roll back the complete
healthy pass. Deleted foreign children remain intact without hiding healthy
siblings. Live result queries also require live panel and patient parents.
Conditional owner-list/count notices distinguish withheld results from an empty
panel; the count does not fetch either patient's clinical text. Actual table
objects in the SQL tree preserve child-only useLive subscriptions.

Raw editor joins remain unfiltered, so their existing basis check refuses a
foreign row rather than creating an apparently clean form. Reload must validate
the fetched basis and acknowledge the current draft before cancelling/resetting
the saver. Keep the read-only ownership marker out of the stored CAS basis.
No codec/schema/backup format change is needed for these boundaries.

## Retained clinical choices and reminder-aware recovery (0.11.58)

The existing clinical trash now supports companions and follow-ups as well as
the seven original kinds. Its lossless SQLite-row/shown-patient basis includes
the existing immutable clinical sequence. Even an identical same-millisecond
restore/delete cycle requires a fresh choice. History sequence is an indexed
scalar lookup after bounded pagination; count and global sorting do not fetch
whole clinical/history bodies. The helper keeps actual table objects for live
observers, but qualifies the outer record id with explicit schema identifiers:
Drizzle otherwise strips its qualifier in a single-table SQL expression and
SQLite may bind an inner id instead. Never interpolate user identifiers.

Companion delete also checks shown row and sequence. Follow-up clinical actions
compare the originally shown full clinical row and desired reminder revision,
excluding only notificationId and reminderAppliedRevision, which are native
receipts. The outcome prompt retains its opening basis across live refresh.
Old or repeated native choices cannot silently affect a corrected row. Mount,
focus and original dataset admission remain distinct from clinical row equality.

Restore changes tombstone/touch only for a companion. Follow-up restore also
increments desired reminder revision and marks receipt dirty, while preserving
status, outcome, completion time, deadline and original episode. Required audit
and immutable clinical snapshots commit with the row. Awaited reconciliation
holds the outer original dataset admission; it does not ask permission on its
own. Native receipt failure leaves recoverable clinical data and the existing
card's reminder retry, with one conditional notice rather than a false restore
failure. Unsupported imported state remains intact and refused. Native receipt
writes do not create fabricated clinical corrections. Draft publication receipts
still return the original recovered id, never a duplicate record.

## Note mutation boundaries and retained card choices (0.11.61)

The ordinary note writers now require the original live patient and, whenever
encounterId is non-null, its live matching encounter. Undefined creation context
still resolves the active episode inside the transaction; explicit null stays
unassociated. A closed but live original encounter remains valid. Imported empty
IDs are checked as IDs rather than interpreted as null. Version restoration uses
the same parent boundary. No association is guessed or repaired.

NotePatch excludes patient/encounter identity. Runtime keys are checked against
the editable fields, so a cast/object spread cannot alter tombstones, IDs or
stored search metadata. Undefined patch fields are omitted from both the SQL
write and merged search projection; explicit null clears the field. Content
and meaningful versions still commit together. Delete and trash restore now
require their audit in that same synchronous transaction. An audit failure
rolls back the mutation; missing/alive/repeated requests are refused.

A note card carries a short ephemeral SQLite tuple of note/episode identity,
creation/update time, latest immutable note version and existing delete/restore
audit count. The shown patient is supplied separately. Full bodies are not
loaded into the list, and the existing 32+1-page/33KB regression bound is unchanged.
Same-clock edits that change back and identical delete/restore cycles still
invalidate the old choice. The scalar queries use qualified outer columns:
their consumers retain a join because Drizzle's single-table projection would
otherwise remove those qualifiers inside correlated SQL. Actual SQLite tests
pin that behavior and the added live-query table dependencies.

All retained note-card pin/delete callers pass this shown basis and original
dataset admission, plus mount/focus and a synchronous single-flight latch.
Trash restore passes both the exact shown tombstone and lifecycle count. Trusted
immediate internal writers may omit a shown-card basis; this is not permission
for a new retained UI callback to do so. No schema, stored codec, route, dependency,
permission or encrypted archive change is introduced.

## Owner-requested local development evidence (decision, not implemented)

The 2026-10-11 supplied conversation requests enough local patient/settings/use
history for a coding agent to investigate weeks later. Clinical truth remains in
the existing records and immutable correction history. Developer activity must
describe receipts/failures/settings and evidence gaps without duplicating note
bodies or secrets. Default diagnostics and a deliberate selected clinical export
have different contracts, now stated in AGENTS.md. There is no automatic upload.

The current 100-entry error log does not provide that history, and parameter
redaction does not prove that arbitrary messages/stacks are safe. Implement
bounded content-free diagnostics and handled export failures first, then a local
versioned evidence manifest with source/app/dataset lineage, selected scope,
retention/completeness boundaries and an independent reader. Never label an
unobserved interaction, lost segment or failed native action as successful.
This decision introduces no recorder framework or patient export today.

## Places recovery and original device choices (0.11.62)

The existing trash adds one places/extensions section: bounded20+1 keyset
pages, matching total and independent read errors. Sorting/counting reads short
metadata. Only page rows hydrate their full SQLite basis by existing primary-key
indexes; scans/temp sorting remain possible. Correlated lifecycle IDs and page
IDs are explicitly qualified with fixed schema/alias identifiers. Actual table
objects retain useLive subscriptions. No new schema or route is needed.

The ephemeral basis preserves SQLite storage type/value, then uses the existing
form canonicalization and SHA256. It includes all current row columns and the
existing id-only deletion/restoration audit count; extensions include original
parent name, switchboard, deletion and lifecycle. The switchboard matters for
a retained dial destination, even when updatedAt does not advance. The basis is
neither a clinical record codec nor a stored/archive format. Required audit and
soft delete/restore commit in one synchronous transaction. Parent restore does
not undelete separately deleted children. Search rebuild uses the restored row
and the validated original parent's current name, without moving a child.

Retained dialogs and native actions keep original dataset, shown basis, readable
query result, mount/focus and a synchronous attempt latch. Device operations are
admitted across native awaits so restore cannot replace their underlying source.
The verified row supplies the actual destination. After copy/launcher acknowledgment,
optional usage rechecks the original live row in SQL. Optional counter/haptic
failure records literal technical context and does not report a successful copy
as failed; synchronous native throws and Promise rejection are both handled.
Closing/opening a chooser is not proof of call completion. The shared doctor map
caller also validates its original doctor/place association.

Extension star is parent-screen work, sharing that action latch and original
intent. Its backend requires shown basis and explicit valid now; a tombstone,
changed/missing parent or stale row cannot be starred by id alone. Ordinary
place/extension form writers accept only declared runtime keys. Undefined
corrections follow Drizzle's omission behavior, explicit null clears supported
fields, and rename/search propagation commits with the row. Deliberate valid
parent reassignment remains supported; no implicit move or generic notebook
history layer is introduced. Other notebook/doctor actions are separate work.

## Default technical diagnostic boundary (.63)

Default diagnostic data is a closed projection in lib/error-diagnostic.ts, not
an attempt to scrub arbitrary error text. Known kinds/codes, fixed contexts,
trusted app identity and bounded canonical Android bundle coordinates suffice
for routine technical reports. Hermes offsets are distinct from source columns.
Exact reviewed notices preserve useful recovery/validation instructions; unknown
messages use a fixed fallback. Sensitive selected clinical evidence has the
separate owner-authorized contract above and is not implicitly included here.

The platform log uses strict version-2 JSONL with bounded native byte reads and
explicit incomplete/read-failure states. Its persistent write marker protects
honesty about interruption, not lossless atomic replacement or power durability.
Legacy objects are projected before display/rewrite/export. Share snapshots are
immutable, capped at20 files/10MiB with24-hour grace, and pinned until their
native await ends even when the screen departs. Only exact direct owned UUID
files may be retired; lack of an eligible victim refuses allocation. Android
Directory.uri ends in slash, so retention uses File.name and exact reconstructed
owner comparison. Recipient reading is not established by chooser completion.

Report UI and route boundaries retain focus/mount/effect-lifetime and one action
latch, and handle read/write/share/copy failures. Only the previous JS handler's
explicit handoff is sanitized; other native exception routes can bypass it.
The installed share module's retained pending state after a launch failure needs
physical/provider acceptance; no fake Promise retry guarantee is made. This
bounded100-error window is not the requested complete weeks-long use history.

## Original extension menu navigation (.64)

The existing star/edit/delete menu permits native Back/outside dismissal. It
adds no fourth button. Edit navigation uses the parent row's original shown
basis, dataset, focus/mount/read and shared synchronous action latch. The existing
live-child/original-parent SQL validator runs under dataset admission immediately
before routing. This catches hidden changes that a retained cached UI cannot see,
without writing a record to open its editor. No new route or schema is required.
An old native menu callback cannot navigate after the screen or dataset changes.

## Birth identity versus derived age (.65)

Normal patient raw publication already refuses future birth dates, while imported
base snapshots preserve historical raw identity. Age display/calculation must not
turn that uncertainty into a newborn, negative years or NaN. The pure helpers
use civil-calendar day difference and withhold an unestablished result. A later
unknown hour on the same birth date remains valid. No stored record is rewritten,
manual fallback without DOB remains usable and existing leap-day behavior stays.

## Explicit result follow-through (0.11.72)

The existing follow-up channel `lab` is the owner's explicit selection for
tracking a result. It can describe a lab, pathology or imaging report. Other
channels retain ordinary completion. Pending result follow-ups progress from
waiting to received, reviewed and one recorded decision (action performed or
no action needed). These milestones record the owner's actions, not a clinical
interpretation or a change to an order. Closure requires a decision and uses
normal follow-up completion, including reminder cancellation. A correction
within an open follow-up steps back one milestone and retains the past version.

Migration 0033 adds nullable `follow_ups.result_stage`. Old statuses and outcome
text are retained without inferring any milestones. Keep the original patient,
encounter, due date and reminder while the result is in progress. Each change,
its clinical history and local audit commit in one transaction. The discharge
read includes the exact stage, so even a same-millisecond progression invalidates
an older discharge preview. The existing backup table importer preserves the
stage on current archives and leaves it absent when an older archive has no column.
