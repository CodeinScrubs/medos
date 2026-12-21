import { beforeEach, describe, expect, it } from '@jest/globals';

import {
  attachments,
  auditLog,
  backupRuns,
  callImports,
  consultations,
  consultRequestDrafts,
  doctors,
  followUps,
  imagingStudies,
  notes,
  noteDrafts,
  occasionFormDrafts,
  occasions,
  patients,
  patientFormDrafts,
  recordingJobs,
  settings,
  taskDrafts,
  tasks,
  workspaceFormDrafts,
} from '@/db/schema';
import { encodeOccasionForm, initialOccasionForm } from '@/features/doctors/occasion-form-draft';
import { encodePatientForm, initialPatientFields } from '@/features/patients/form-draft';
import { newId, stamps } from '@/lib/ids';
import { createTestDatabase, type TestDatabase } from '@/test/sqljs';

import { importTables } from './import';
import { parseManifest } from './manifest';
import { BACKUP_FILE_RE, backupFileName, restoreTargetPath } from './paths';

/*
 * Restore at the database level, the way the phone does it: the backup is a
 * VACUUM INTO copy, attached next to the live database and imported.
 */

let fileCounter = 0;

/** Snapshot `backup` into sql.js's in-memory file system and attach it to `live`. */
function attachAsBackup(live: TestDatabase, backup: TestDatabase): void {
  fileCounter += 1;
  const path = `/restore-test-${fileCounter}.db`;
  backup.conn.execSync(`VACUUM INTO '${path}'`);
  live.conn.execSync(`ATTACH DATABASE '${path}' AS restore_src`);
}

async function addPatient(t: TestDatabase, firstName: string, extra: Partial<typeof patients.$inferInsert> = {}) {
  const id = newId();
  await t.db.insert(patients).values({ id, ...stamps(), firstName, lastName: 'Test', status: 'outpatient', ...extra });
  return id;
}

async function putSetting(t: TestDatabase, key: string, value: unknown) {
  await t.db
    .insert(settings)
    .values({ key, value: JSON.stringify(value), updatedAt: new Date() })
    .onConflictDoUpdate({ target: settings.key, set: { value: JSON.stringify(value) } });
}

async function addAudit(t: TestDatabase, id: string) {
  await t.db.insert(auditLog).values({ id, ...stamps(), at: new Date(), action: 'patient.deleted' });
}

async function addBackupRun(t: TestDatabase, id: string, status: 'running' | 'success') {
  await t.db.insert(backupRuns).values({ id, ...stamps(), startedAt: new Date(), trigger: 'manual', status });
}

const names = async (t: TestDatabase) =>
  (await t.db.select({ n: patients.firstName }).from(patients).orderBy(patients.firstName)).map((r) => r.n);

const settingValue = async (t: TestDatabase, key: string) =>
  (await t.db.select().from(settings)).find((s) => s.key === key)?.value ?? null;

describe('importTables', () => {
  it.each([
    "CREATE TABLE voice_edit_versions (id text PRIMARY KEY, body text); INSERT INTO voice_edit_versions VALUES ('edit', 'cut')",
    'ALTER TABLE attachments ADD COLUMN voice_edit text',
  ])('refuses alternate-branch schema even if its migration count is supported (%s)', async (change) => {
    await addPatient(live, 'Current');
    await addPatient(backup, 'Preview');
    backup.conn.execSync(change);
    attachAsBackup(live, backup);
    expect(() => importTables(live.conn)).toThrow('ساختار این بکاپ با نسخهٔ نصب‌شده سازگار نیست');
    expect(await names(live)).toEqual(['Current']);
  });
  it('restores current workspace raw documents and revisions without decoding or normalizing them', async () => {
    await backup.db.insert(workspaceFormDrafts).values({
      id: 'synthetic-raw',
      ...stamps(),
      kind: 'topic',
      parentId: null,
      recordId: 'synthetic-topic',
      scope: '[null,"synthetic-topic"]',
      body: ' {"version":99,"fields":{"dateText":"1404/10/","body":" exact words  "}} ',
      revision: 17,
    });
    const expected = backup.db.select().from(workspaceFormDrafts).get()!;
    attachAsBackup(live, backup);
    live.conn.execSync('PRAGMA foreign_keys = OFF');
    try {
      importTables(live.conn);
    } finally {
      live.conn.execSync('PRAGMA foreign_keys = ON');
    }
    expect(live.db.select().from(workspaceFormDrafts).get()).toEqual(expected);
    expect(live.conn.getAllSync('PRAGMA foreign_key_check')).toEqual([]);
  });
  it('restores a pre-workspace-draft backup and leaves the new optional table empty', async () => {
    await addPatient(backup, 'Synthetic older backup');
    live.db
      .insert(workspaceFormDrafts)
      .values({ id: 'synthetic-local', ...stamps(), kind: 'idea', scope: '[null,null]', body: 'local draft' })
      .run();
    backup.conn.execSync('DROP TABLE workspace_form_drafts');
    attachAsBackup(live, backup);
    live.conn.execSync('PRAGMA foreign_keys = OFF');
    try {
      importTables(live.conn);
    } finally {
      live.conn.execSync('PRAGMA foreign_keys = ON');
    }
    expect(live.db.select().from(workspaceFormDrafts).all()).toEqual([]);
    expect(await names(live)).toEqual(['Synthetic older backup']);
  });
  it('restores pre-context note drafts with SQL defaults without inventing an origin or losing raw text', async () => {
    const patientId = await addPatient(backup, 'Synthetic legacy note draft');
    await backup.db.insert(noteDrafts).values({
      id: 'legacy-note-draft',
      ...stamps(),
      patientId,
      type: 'general',
      body: 'Exact legacy words',
      voices: [],
    });
    const expected = backup.db.select().from(noteDrafts).get()!;
    backup.conn.execSync('ALTER TABLE note_drafts DROP COLUMN origin');
    backup.conn.execSync('ALTER TABLE note_drafts DROP COLUMN raw_date');
    backup.conn.execSync('ALTER TABLE note_drafts DROP COLUMN revision');
    attachAsBackup(live, backup);
    live.conn.execSync('PRAGMA foreign_keys = OFF');
    try {
      importTables(live.conn);
    } finally {
      live.conn.execSync('PRAGMA foreign_keys = ON');
    }
    expect(live.db.select().from(noteDrafts).get()).toEqual({ ...expected, origin: null, rawDate: null, revision: 0 });
    expect(live.conn.getAllSync('PRAGMA foreign_key_check')).toEqual([]);
  });

  it('preserves current note origins, revisions and invalid raw date/clock through actual import', async () => {
    const patientId = await addPatient(backup, 'Synthetic current note draft');
    await backup.db.insert(noteDrafts).values({
      id: 'current-note-draft',
      ...stamps(),
      patientId,
      type: 'general',
      body: 'Exact current words',
      origin: JSON.stringify({ version: 1, patientId, noteId: null, encounterId: null, basis: null }),
      rawDate: { dateText: '1404/10/', clockText: '2:', customOpen: true },
      revision: 17,
      voices: [],
    });
    const expected = backup.db.select().from(noteDrafts).get()!;
    attachAsBackup(live, backup);
    live.conn.execSync('PRAGMA foreign_keys = OFF');
    try {
      importTables(live.conn);
    } finally {
      live.conn.execSync('PRAGMA foreign_keys = ON');
    }
    expect(live.db.select().from(noteDrafts).get()).toEqual(expected);
    expect(live.conn.getAllSync('PRAGMA foreign_key_check')).toEqual([]);
  });

  it('preserves durable stopped voice states and acknowledgement links through current restore', async () => {
    const patientId = await addPatient(backup, 'Synthetic voice');
    const captured = new Date('2026-01-01T12:00:00Z');
    await backup.db.insert(attachments).values({
      id: 'saved-voice',
      ...stamps(captured),
      entityType: 'patient',
      entityId: patientId,
      patientId,
      kind: 'voice',
      relativePath: 'media/imports/saved.m4a',
      capturedAt: captured,
    });
    for (const state of ['ready', 'saved', 'discarding'] as const) {
      await backup.db.insert(recordingJobs).values({
        id: `synthetic-${state}`,
        ...stamps(captured),
        entityType: 'patient',
        entityId: patientId,
        patientId,
        sourceUri: 'file:///synthetic-cache.m4a',
        capturedAt: captured,
        durationMs: 1200,
        relativePath: `media/imports/${state}.m4a`,
        checksum: 'a'.repeat(64),
        sizeBytes: 1234,
        state,
        revision: 3,
        attachmentId: state === 'saved' ? 'saved-voice' : null,
        deletedAt: state === 'discarding' ? captured : null,
      });
    }
    attachAsBackup(live, backup);
    live.conn.execSync('PRAGMA foreign_keys = OFF');
    try {
      importTables(live.conn);
    } finally {
      live.conn.execSync('PRAGMA foreign_keys = ON');
    }
    expect(live.db.select().from(recordingJobs).all()).toEqual(backup.db.select().from(recordingJobs).all());
    expect(live.conn.getAllSync('PRAGMA foreign_key_check')).toEqual([]);
  });

  it('does not keep stopped operations from the replaced dataset when restoring a pre-voice-journal archive', async () => {
    const patientId = await addPatient(live, 'Synthetic original');
    await live.db.insert(recordingJobs).values({
      id: 'stale-voice',
      ...stamps(),
      entityType: 'patient',
      entityId: patientId,
      patientId,
      sourceUri: 'file:///synthetic-cache.m4a',
      capturedAt: new Date(),
      durationMs: 1200,
      relativePath: 'media/imports/stale.m4a',
    });
    await addPatient(backup, 'Synthetic restored');
    backup.conn.execSync('DROP TABLE recording_jobs');
    attachAsBackup(live, backup);
    live.conn.execSync('PRAGMA foreign_keys = OFF');
    try {
      importTables(live.conn);
    } finally {
      live.conn.execSync('PRAGMA foreign_keys = ON');
    }
    expect(live.db.select().from(recordingJobs).all()).toEqual([]);
    expect(live.conn.getAllSync('PRAGMA foreign_key_check')).toEqual([]);
  });

  let live: TestDatabase;
  let backup: TestDatabase;

  beforeEach(async () => {
    live = await createTestDatabase();
    backup = await createTestDatabase();
  });

  it('round-trips exact raw occasion drafts and their retired publication links', async () => {
    backup.db
      .insert(doctors)
      .values({ id: 'draft-doctor', ...stamps(), firstName: 'Synthetic', lastName: 'Colleague' })
      .run();
    backup.db
      .insert(occasions)
      .values({
        id: 'draft-occasion',
        ...stamps(),
        doctorId: 'draft-doctor',
        kind: 'birthday',
        title: 'Synthetic birthday',
        jalaliMonth: 12,
        jalaliDay: 30,
      })
      .run();
    const document = initialOccasionForm(null, null, new Date('2026-10-07'));
    document.fields.dateText = '1405/12/';
    document.fields.messageTemplate = '  Exact raw text\n\nLast line\n';
    for (const retired of [false, true])
      backup.db
        .insert(occasionFormDrafts)
        .values({
          id: retired ? 'retired-draft' : 'open-draft',
          ...stamps(),
          doctorId: 'draft-doctor',
          occasionId: null,
          formKey: 'new',
          body: encodeOccasionForm(document),
          revision: retired ? 8 : 7,
          committedOccasionId: retired ? 'draft-occasion' : null,
          deletedAt: retired ? new Date('2026-10-07') : null,
        })
        .run();
    attachAsBackup(live, backup);
    live.conn.execSync('PRAGMA foreign_keys = OFF');
    try {
      importTables(live.conn);
    } finally {
      live.conn.execSync('PRAGMA foreign_keys = ON');
    }
    expect(live.db.select().from(occasionFormDrafts).all()).toEqual(backup.db.select().from(occasionFormDrafts).all());
    expect(live.conn.getAllSync('PRAGMA foreign_key_check')).toEqual([]);
  });

  it('does not retain an old occasion draft when restoring an archive from before that table existed', async () => {
    live.db
      .insert(doctors)
      .values({ id: 'old-draft-doctor', ...stamps(), firstName: 'Synthetic', lastName: 'Colleague' })
      .run();
    live.db
      .insert(occasionFormDrafts)
      .values({
        id: 'old-draft',
        ...stamps(),
        doctorId: 'old-draft-doctor',
        formKey: 'new',
        body: encodeOccasionForm(initialOccasionForm(null, null, new Date('2026-10-07'))),
      })
      .run();
    await addPatient(backup, 'Older archive');
    backup.conn.execSync('DROP TABLE occasion_form_drafts');
    attachAsBackup(live, backup);
    live.conn.execSync('PRAGMA foreign_keys = OFF');
    try {
      importTables(live.conn);
    } finally {
      live.conn.execSync('PRAGMA foreign_keys = ON');
    }
    expect(live.db.select().from(occasionFormDrafts).all()).toEqual([]);
    expect(live.conn.getAllSync('PRAGMA foreign_key_check')).toEqual([]);
  });

  it('imports legacy occasions with durable repair defaults and preserves their old native ids', async () => {
    backup.db
      .insert(doctors)
      .values({ id: 'colleague', ...stamps(), firstName: 'Example', lastName: 'Colleague' })
      .run();
    backup.db
      .insert(occasions)
      .values({
        id: 'legacy-occasion',
        ...stamps(),
        doctorId: 'colleague',
        title: 'Birthday',
        jalaliMonth: 12,
        jalaliDay: 30,
        notificationId: 'previous-phone-id',
      })
      .run();
    backup.conn.execSync(
      'ALTER TABLE occasions DROP COLUMN reminder_revision; ALTER TABLE occasions DROP COLUMN reminder_applied_revision;',
    );
    attachAsBackup(live, backup);
    live.conn.execSync('PRAGMA foreign_keys = OFF');
    try {
      importTables(live.conn);
    } finally {
      live.conn.execSync('PRAGMA foreign_keys = ON');
    }
    expect(live.db.select().from(occasions).get()).toMatchObject({
      doctorId: 'colleague',
      title: 'Birthday',
      jalaliMonth: 12,
      jalaliDay: 30,
      notificationId: 'previous-phone-id',
      reminderRevision: 0,
      reminderAppliedRevision: -1,
    });
    expect(live.conn.getAllSync('PRAGMA foreign_key_check')).toEqual([]);
  });

  it('imports task backups predating optional reminders without enabling any alarm', async () => {
    await backup.db
      .insert(tasks)
      .values({ id: 'legacy-task', ...stamps(), title: 'Review', dueAt: new Date('2030-01-02T12:00:00Z') });
    backup.conn.execSync(
      'ALTER TABLE tasks DROP COLUMN reminder_enabled; ALTER TABLE tasks DROP COLUMN notification_id; ALTER TABLE tasks DROP COLUMN reminder_revision; ALTER TABLE tasks DROP COLUMN reminder_applied_revision; ALTER TABLE tasks DROP COLUMN schedule_draft; ALTER TABLE tasks DROP COLUMN schedule_draft_revision;',
    );
    attachAsBackup(live, backup);
    importTables(live.conn);
    expect(live.db.select().from(tasks).get()).toMatchObject({
      title: 'Review',
      reminderEnabled: false,
      notificationId: null,
      reminderRevision: 0,
      reminderAppliedRevision: -1,
      scheduleDraft: null,
      scheduleDraftRevision: 0,
    });
  });

  it('restores raw unfinished task schedule text and reminder intent together', async () => {
    const draft = {
      hasDue: true,
      dateText: '۱۴۰',
      clockText: '۱:',
      reminderEnabled: true,
      baseSchedule: '[null,false]',
    };
    await backup.db
      .insert(tasks)
      .values({ id: 'draft-task', ...stamps(), title: 'Review', scheduleDraft: draft, scheduleDraftRevision: 4 });
    attachAsBackup(live, backup);
    importTables(live.conn);
    expect(live.db.select().from(tasks).get()).toMatchObject({
      scheduleDraft: draft,
      scheduleDraftRevision: 4,
      dueAt: null,
      reminderEnabled: false,
    });
  });

  it('restores legacy follow-ups with SQL defaults that request reminder reconciliation', async () => {
    const patientId = await addPatient(backup, 'Legacy');
    await backup.db.insert(followUps).values({
      id: 'legacy-reminder',
      ...stamps(),
      patientId,
      dueAt: new Date('2030-01-02T12:00:00Z'),
      reason: 'Review',
      channel: 'lab',
      status: 'done',
      outcome: 'Previous summary',
      notificationId: 'previous-phone-id',
    });
    backup.conn.execSync(
      'ALTER TABLE follow_ups DROP COLUMN reminder_revision; ALTER TABLE follow_ups DROP COLUMN reminder_applied_revision; ALTER TABLE follow_ups DROP COLUMN result_stage;',
    );
    attachAsBackup(live, backup);
    live.conn.execSync('PRAGMA foreign_keys = OFF');
    try {
      importTables(live.conn);
    } finally {
      live.conn.execSync('PRAGMA foreign_keys = ON');
    }
    expect(live.db.select().from(followUps).get()).toMatchObject({
      notificationId: 'previous-phone-id',
      reminderRevision: 0,
      reminderAppliedRevision: -1,
      reason: 'Review',
      status: 'done',
      outcome: 'Previous summary',
      resultStage: null,
    });
  });

  it('preserves result progress and an interrupted reminder generation in a current backup', async () => {
    const patientId = await addPatient(backup, 'Current');
    await backup.db.insert(followUps).values({
      id: 'pending-repair',
      ...stamps(),
      patientId,
      dueAt: new Date('2030-01-02T12:00:00Z'),
      reason: 'Review',
      channel: 'lab',
      resultStage: 'reviewed',
      reminderRevision: 8,
      reminderAppliedRevision: -1,
    });
    attachAsBackup(live, backup);
    live.conn.execSync('PRAGMA foreign_keys = OFF');
    try {
      importTables(live.conn);
    } finally {
      live.conn.execSync('PRAGMA foreign_keys = ON');
    }
    expect(live.db.select().from(followUps).get()).toMatchObject({
      status: 'pending',
      resultStage: 'reviewed',
      reminderRevision: 8,
      reminderAppliedRevision: -1,
    });
  });

  it('restores unsubmitted consult questions separately and accepts backups predating them', async () => {
    // Match engine.importDatabase: replacement disables statement-level FKs,
    // then importTables checks the entire result before committing.
    live.conn.execSync('PRAGMA foreign_keys = OFF');
    try {
      const patientId = await addPatient(backup, 'Request');
      await backup.db
        .insert(consultRequestDrafts)
        .values({ id: 'request', ...stamps(), patientId, specialty: 'Service', reason: 'Question', revision: 4 });
      attachAsBackup(live, backup);
      importTables(live.conn);
      expect(live.db.select().from(consultRequestDrafts).get()).toMatchObject({
        specialty: 'Service',
        reason: 'Question',
        revision: 4,
        consultId: null,
      });
      expect(live.db.select().from(consultations).all()).toHaveLength(0);
      live.conn.execSync('DETACH DATABASE restore_src');
      backup.conn.execSync('DROP TABLE consult_request_drafts');
      attachAsBackup(live, backup);
      importTables(live.conn);
      expect(live.db.select().from(consultRequestDrafts).all()).toHaveLength(0);
    } finally {
      live.conn.execSync('PRAGMA foreign_keys = ON');
    }
  });

  it('restores quick-add task drafts without turning them into tasks', async () => {
    const patientId = await addPatient(backup, 'Draft');
    await backup.db.insert(taskDrafts).values({
      id: 'draft',
      ...stamps(),
      scopeKey: `patient:${patientId}`,
      patientId,
      title: 'Recover me',
      revision: 3,
    });
    attachAsBackup(live, backup);
    importTables(live.conn);
    expect(live.db.select().from(taskDrafts).get()).toMatchObject({ title: 'Recover me', revision: 3, taskId: null });
  });

  it('accepts backups predating task drafts and removes drafts absent from that backup', async () => {
    await live.db
      .insert(taskDrafts)
      .values({ id: 'live', ...stamps(), scopeKey: 'global', title: 'Newer than backup' });
    backup.conn.execSync('DROP TABLE task_drafts');
    attachAsBackup(live, backup);
    importTables(live.conn);
    expect(live.db.select().from(taskDrafts).all()).toHaveLength(0);
  });

  it('restores consult drafts and their concurrency token with their patient', async () => {
    const patientId = await addPatient(backup, 'Consult');
    await backup.db.insert(consultations).values({
      id: 'consult',
      ...stamps(),
      patientId,
      reason: 'Question',
      draftResponse: 'Draft',
      draftInstruction: 'Later',
      draftRevision: 7,
    });
    attachAsBackup(live, backup);
    importTables(live.conn);
    expect(live.db.select().from(consultations).get()).toMatchObject({
      draftResponse: 'Draft',
      draftInstruction: 'Later',
      draftRevision: 7,
      status: 'pending',
    });
  });

  it('restores a pre-draft consult backup using SQL defaults without inventing a response', async () => {
    const patientId = await addPatient(backup, 'Legacy');
    await backup.db.insert(consultations).values({ id: 'legacy', ...stamps(), patientId, reason: 'Question' });
    backup.conn.execSync(
      'ALTER TABLE consultations DROP COLUMN draft_response; ALTER TABLE consultations DROP COLUMN draft_instruction; ALTER TABLE consultations DROP COLUMN draft_revision;',
    );
    attachAsBackup(live, backup);
    importTables(live.conn);
    expect(live.db.select().from(consultations).get()).toMatchObject({
      draftResponse: '',
      draftInstruction: '',
      draftRevision: 0,
      response: null,
      status: 'pending',
    });
  });

  it('replaces the clinical record with the backup’s', async () => {
    await addPatient(live, 'Current');
    await addPatient(backup, 'Alpha');
    await addPatient(backup, 'Beta');
    attachAsBackup(live, backup);

    const result = importTables(live.conn);

    expect(await names(live)).toEqual(['Alpha', 'Beta']);
    expect(result.rows).toBeGreaterThanOrEqual(2);
    expect(live.conn.getAllSync('PRAGMA foreign_key_check')).toEqual([]);
  });

  it('keeps this phone’s migration history and backup log', async () => {
    await addBackupRun(live, 'run-live', 'success');
    // A backup's own snapshot holds its run still marked "running".
    await addBackupRun(backup, 'run-in-backup', 'running');
    const migrationsBefore = live.conn.getAllSync('SELECT * FROM __drizzle_migrations');
    attachAsBackup(live, backup);

    importTables(live.conn);

    expect((await live.db.select().from(backupRuns)).map((r) => r.id)).toEqual(['run-live']);
    expect(live.conn.getAllSync('SELECT * FROM __drizzle_migrations')).toEqual(migrationsBefore);
  });

  it('keeps this phone’s backup settings and takes every other setting from the backup', async () => {
    await putSetting(live, 'backup.folderUri', 'content://this-phone');
    await putSetting(live, 'lock.enabled', false);
    await putSetting(backup, 'backup.folderUri', 'content://old-phone');
    await putSetting(backup, 'lock.enabled', true);
    attachAsBackup(live, backup);

    importTables(live.conn);

    expect(await settingValue(live, 'backup.folderUri')).toBe('"content://this-phone"');
    expect(await settingValue(live, 'lock.enabled')).toBe('true');
  });

  /*
   * What makes a killed restore recoverable: the marker saying "the files were
   * replaced, the database was not" is an ordinary setting, so the import that
   * commits the new database deletes it in the same transaction. There is no
   * moment where the marker and the data disagree.
   */
  it('clears the restore-in-flight marker in the transaction that commits the data', async () => {
    await putSetting(live, 'restore.inFlight', { dir: 'abc', at: 1 });
    await putSetting(live, 'backup.folderUri', 'content://this-phone');
    attachAsBackup(live, backup);

    importTables(live.conn);

    expect(await settingValue(live, 'restore.inFlight')).toBeNull();
    // And it is not simply that every setting went: the phone's own stayed.
    expect(await settingValue(live, 'backup.folderUri')).toBe('"content://this-phone"');
  });

  /*
   * A backup taken while an earlier restore was unresolved carries that
   * restore's marker in its settings. Importing it would tell the next launch
   * to put old files back over the dataset that was just restored.
   */
  it('never takes restore state from the backup', async () => {
    await putSetting(live, 'restore.inFlight', { dir: 'live-run', at: 1 });
    await putSetting(backup, 'restore.inFlight', { dir: 'from-the-backup', at: 2 });
    await putSetting(backup, 'restore.mediaUnresolved', 3);
    await putSetting(backup, 'lock.enabled', true);
    attachAsBackup(live, backup);

    importTables(live.conn);

    expect(await settingValue(live, 'restore.inFlight')).toBeNull();
    expect(await settingValue(live, 'restore.mediaUnresolved')).toBeNull();
    // Everything else still comes from the backup.
    expect(await settingValue(live, 'lock.enabled')).toBe('true');
  });

  it('merges the audit log instead of replacing it', async () => {
    await addAudit(live, 'a-live');
    await addAudit(live, 'a-shared');
    await addAudit(backup, 'a-shared');
    await addAudit(backup, 'a-backup');
    attachAsBackup(live, backup);

    importTables(live.conn);

    const ids = (await live.db.select({ id: auditLog.id }).from(auditLog)).map((r) => r.id).sort();
    expect(ids).toEqual(['a-backup', 'a-live', 'a-shared']);
  });

  it('restores a backup made before a column existed', async () => {
    await addPatient(backup, 'Alpha');
    backup.conn.execSync('ALTER TABLE patients DROP COLUMN summary');
    await addPatient(live, 'Current', { summary: 'to be replaced' });
    attachAsBackup(live, backup);

    importTables(live.conn);

    const rows = await live.db.select({ firstName: patients.firstName, summary: patients.summary }).from(patients);
    expect(rows).toEqual([{ firstName: 'Alpha', summary: null }]);
  });

  it('empties a table the backup does not have', async () => {
    const patientId = await addPatient(live, 'Current');
    await live.db
      .insert(imagingStudies)
      .values({ id: newId(), ...stamps(), patientId, modality: 'ct', status: 'done' });
    backup.conn.execSync('DROP TABLE imaging_studies');
    attachAsBackup(live, backup);

    importTables(live.conn);

    expect(await live.db.select().from(imagingStudies)).toEqual([]);
  });

  it('refuses a database without the original MedOS core before replacing any live table', async () => {
    await addPatient(live, 'Current');
    backup.conn.execSync('PRAGMA foreign_keys = OFF; DROP TABLE patients; DROP TABLE notes;');
    attachAsBackup(live, backup);
    expect(() => importTables(live.conn)).toThrow('دیتابیس');
    expect(await names(live)).toEqual(['Current']);
  });

  it('refuses a counterfeit empty patients table instead of treating it as an empty valid record', async () => {
    await addPatient(live, 'Current');
    backup.conn.execSync('PRAGMA foreign_keys = OFF; DROP TABLE patients; CREATE TABLE patients (id TEXT);');
    attachAsBackup(live, backup);
    expect(() => importTables(live.conn)).toThrow('دیتابیس');
    expect(await names(live)).toEqual(['Current']);
  });

  it('accepts a genuinely empty MedOS database, including old versions without newer tables', async () => {
    await addPatient(live, 'Current');
    backup.conn.execSync('DROP TABLE patient_form_drafts; DROP TABLE call_imports;');
    attachAsBackup(live, backup);
    importTables(live.conn);
    expect(await names(live)).toEqual([]);
  });

  it('restores estimates as recorded and keeps unmigrated age-only archives undated', async () => {
    await addPatient(backup, 'Estimate', { ageEstimate: 6, ageUnit: 'week', ageRecordedOn: '2026-09-28' });
    attachAsBackup(live, backup);
    importTables(live.conn);
    expect(live.db.select().from(patients).get()).toMatchObject({
      ageYears: null,
      ageEstimate: 6,
      ageUnit: 'week',
      ageRecordedOn: '2026-09-28',
      birthDate: null,
    });
  });
  it('does not assign a date or unit to older archive rows', async () => {
    await addPatient(backup, 'Legacy', { ageYears: 12 });
    backup.conn.execSync(
      'ALTER TABLE patients DROP COLUMN age_estimate; ALTER TABLE patients DROP COLUMN age_unit; ALTER TABLE patients DROP COLUMN age_recorded_on; ALTER TABLE lab_values DROP COLUMN preset_range;',
    );
    attachAsBackup(live, backup);
    importTables(live.conn);
    expect(live.db.select().from(patients).get()).toMatchObject({
      ageYears: 12,
      ageEstimate: null,
      ageUnit: null,
      ageRecordedOn: null,
    });
  });
  it('restores exact raw patient form drafts without publishing their invalid fields', async () => {
    const patientId = await addPatient(backup, 'Draft target', { ageYears: 24, birthDate: '2001-08-03' });
    const patient = backup.db.select().from(patients).get()!;
    const base = initialPatientFields(patient);
    const body = encodePatientForm({
      version: 1,
      base,
      fields: { ...base, ageYears: '24.5', birthDateText: '1405/07/', summary: 'Unpublished raw text' },
    });
    await backup.db
      .insert(patientFormDrafts)
      .values({ id: 'raw-form', ...stamps(), scopeKey: `patient:${patientId}`, patientId, body, revision: 3 });
    attachAsBackup(live, backup);
    importTables(live.conn);
    expect(live.db.select().from(patientFormDrafts).get()).toMatchObject({
      id: 'raw-form',
      patientId,
      body,
      revision: 3,
      deletedAt: null,
    });
    expect(live.db.select().from(patients).get()).toMatchObject({
      ageYears: 24,
      birthDate: '2001-08-03',
      summary: null,
    });
  });

  it('restores pending, filed and cancelled audio-import journals with their exact links and metadata', async () => {
    const patientId = await addPatient(backup, 'Import target');
    const captured = new Date('2026-10-01T10:00:00Z');
    const importIds = {
      ready: 'b7bd233e-16f3-48a5-a0b5-45327df23686',
      filed: '29b3c8b1-edc0-4f40-82b1-ad8ab50aa8a9',
      discarding: '4618c48f-8ddb-402e-913b-914eff380fdc',
    };
    const sourceBody = JSON.stringify({
      version: 1,
      uri: 'content://example/audio',
      name: 'Example.m4a',
      sizeBytes: 2048,
      recordedAt: null,
      timeSource: 'unknown',
      who: null,
      key: 'Example.m4a',
    });
    await backup.db
      .insert(notes)
      .values({ id: 'import-note', ...stamps(captured), patientId, type: 'phone_followup', noteDate: captured });
    await backup.db.insert(attachments).values({
      id: 'import-audio',
      ...stamps(captured),
      patientId,
      entityType: 'note',
      entityId: 'import-note',
      kind: 'voice',
      relativePath: `media/imports/${importIds.filed}.m4a`,
    });
    for (const state of ['ready', 'filed', 'discarding'] as const) {
      await backup.db.insert(callImports).values({
        id: importIds[state],
        ...stamps(captured),
        patientId,
        sourceBody,
        relativePath: `media/imports/${importIds[state]}.m4a`,
        state,
        revision: 3,
        checksum: 'a'.repeat(64),
        sizeBytes: 2048,
        noteId: state === 'filed' ? 'import-note' : null,
        attachmentId: state === 'filed' ? 'import-audio' : null,
        deletedAt: state === 'discarding' ? captured : null,
      });
    }
    attachAsBackup(live, backup);
    live.conn.execSync('PRAGMA foreign_keys = OFF');
    try {
      importTables(live.conn);
    } finally {
      live.conn.execSync('PRAGMA foreign_keys = ON');
    }
    const rows = live.db.select().from(callImports).all();
    expect(rows).toHaveLength(3);
    expect(rows.find((row) => row.state === 'ready')).toMatchObject({
      sourceBody,
      revision: 3,
      createdAt: captured,
      checksum: 'a'.repeat(64),
      noteId: null,
    });
    expect(rows.find((row) => row.state === 'filed')).toMatchObject({
      noteId: 'import-note',
      attachmentId: 'import-audio',
    });
    expect(rows.find((row) => row.state === 'discarding')!.deletedAt).toEqual(captured);
    expect(live.conn.getAllSync('PRAGMA foreign_key_check')).toEqual([]);
  });

  it('restores a pre-journal backup without retaining import operations from the replaced dataset', async () => {
    const patientId = await addPatient(live, 'Old dataset');
    await live.db
      .insert(callImports)
      .values({ id: 'old-import', ...stamps(), patientId, sourceBody: '{}', relativePath: 'media/imports/old.m4a' });
    await addPatient(backup, 'Backup patient');
    backup.conn.execSync('DROP TABLE call_imports');
    attachAsBackup(live, backup);
    live.conn.execSync('PRAGMA foreign_keys = OFF');
    try {
      importTables(live.conn);
    } finally {
      live.conn.execSync('PRAGMA foreign_keys = ON');
    }
    expect(live.db.select().from(callImports).all()).toEqual([]);
    expect(await names(live)).toEqual(['Backup patient']);
  });

  it('restores an older backup without patient form drafts and clears drafts from the replaced dataset', async () => {
    const body = encodePatientForm({
      version: 1,
      base: null,
      fields: { ...initialPatientFields(), firstName: 'Old dataset draft' },
    });
    await live.db.insert(patientFormDrafts).values({ id: 'old-form', ...stamps(), scopeKey: 'new', body, revision: 1 });
    await addPatient(backup, 'Backup patient');
    backup.conn.execSync('DROP TABLE patient_form_drafts');
    attachAsBackup(live, backup);
    importTables(live.conn);
    expect(live.db.select().from(patientFormDrafts).all()).toEqual([]);
    expect(await names(live)).toEqual(['Backup patient']);
  });

  it('refuses a backup whose rows point at something that is not there', async () => {
    await addPatient(live, 'Current');
    // A note whose patient is missing from the backup: foreign keys are off
    // during the copy, so this is only caught by the check before commit.
    const alpha = await addPatient(backup, 'Alpha');
    await backup.db
      .insert(notes)
      .values({ id: 'n1', ...stamps(), patientId: alpha, type: 'progress', noteDate: new Date() });
    backup.conn.execSync('PRAGMA foreign_keys = OFF');
    backup.conn.execSync("UPDATE notes SET patient_id = 'ghost-patient' WHERE id = 'n1'");
    attachAsBackup(live, backup);

    // The restore turns enforcement off while the tables are refilled, exactly
    // as importDatabase() does on the phone; the check before commit is what
    // catches this.
    live.conn.execSync('PRAGMA foreign_keys = OFF');
    try {
      expect(() => importTables(live.conn)).toThrow('ارجاع‌های نادرست');
    } finally {
      live.conn.execSync('PRAGMA foreign_keys = ON');
    }
    expect(await names(live)).toEqual(['Current']);
    expect(await live.db.select().from(notes)).toEqual([]);
    expect(live.conn.getAllSync('PRAGMA foreign_key_check')).toEqual([]);
  });

  it('changes nothing when any table fails to import', async () => {
    await addPatient(live, 'Current');
    await addPatient(backup, 'Alpha');
    // Give the backup a row the live schema cannot accept: last_name is NOT
    // NULL on the phone, so this table's import fails part-way through.
    backup.conn.execSync('PRAGMA foreign_keys = OFF');
    backup.conn.execSync('CREATE TABLE patients_loose AS SELECT * FROM patients');
    backup.conn.execSync('DROP TABLE patients');
    backup.conn.execSync('ALTER TABLE patients_loose RENAME TO patients');
    backup.conn.execSync(
      "INSERT INTO patients (id, created_at, updated_at, first_name, last_name, status, starred) VALUES ('p2', 1, 1, 'Broken', NULL, 'outpatient', 0)",
    );
    attachAsBackup(live, backup);

    expect(() => importTables(live.conn)).toThrow();
    expect(await names(live)).toEqual(['Current']);
  });
});

describe('restore paths', () => {
  it('accepts only the database and media files', () => {
    expect(restoreTargetPath('db/medos.db')).toBe('database');
    expect(restoreTargetPath('media/2024/06/abc-123.jpg')).toBe('media');
  });

  it.each([
    'media/../medos.db',
    'media/./x.jpg',
    'media//x.jpg',
    '/media/x.jpg',
    'media/',
    'db/other.db',
    '../../etc/passwd',
    'media/x y.jpg',
    'manifest.json',
  ])('refuses %j', (path) => {
    expect(restoreTargetPath(path)).toBeNull();
  });

  it('names backup files by Jalali date and time, in sortable order', () => {
    const name = backupFileName(new Date(2025, 8, 19, 8, 30, 15), true);
    expect(name).toBe('MedOS-1404-06-28_083015-full.medosbak');
    expect(BACKUP_FILE_RE.test(name)).toBe(true);
    // Names from earlier builds, without seconds, are still recognised.
    expect(BACKUP_FILE_RE.test('MedOS-1404-06-28_0830-db.medosbak')).toBe(true);
    // A copy renamed by a sync app is left alone by rotation.
    expect(BACKUP_FILE_RE.test('MedOS-1404-06-28_0830-db (1).medosbak')).toBe(false);
    const later = backupFileName(new Date(2025, 8, 19, 8, 30, 16), true);
    expect(later > name).toBe(true);
  });
});

describe('parseManifest', () => {
  const valid = {
    app: 'MedOS',
    appVersion: '0.1.0',
    createdAt: new Date(2025, 0, 1).toISOString(),
    schemaMigrations: 1,
    includesMedia: true,
    counts: { patients: 3 },
    mediaFiles: 2,
    mediaBytes: 1024,
    device: 'Pixel',
  };

  it('accepts a manifest this app writes', () => {
    expect(parseManifest(valid)).toEqual(valid);
  });

  it.each([
    ['another app', { ...valid, app: 'Other' }],
    ['a bad date', { ...valid, createdAt: 'yesterday' }],
    ['a negative count', { ...valid, counts: { patients: -1 } }],
    ['a missing field', { ...valid, includesMedia: undefined }],
    ['not an object', 'MedOS'],
  ])('rejects %s', (_, manifest) => {
    expect(() => parseManifest(manifest)).toThrow();
  });
});
