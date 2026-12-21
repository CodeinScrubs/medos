import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { eq } from 'drizzle-orm';

import {
  auditLog,
  consultations,
  encounterFormDrafts,
  encounters,
  followUps,
  orders,
  patients,
  tasks,
} from '@/db/schema';
import { importTables } from '@/features/backup/import';
import { createConsult } from '@/features/consults/queries';
import { changeFollowUpResultStage, createFollowUp } from '@/features/followups/queries';
import { createOrder } from '@/features/kardex/queries';
import { createPatient, deletePatient } from '@/features/patients/queries';
import { createTask, updateTask } from '@/features/tasks/queries';
import { newId, softDelete } from '@/lib/ids';
import { useTestDatabase } from '@/test/db-client';
import { createTestDatabase, type TestDatabase } from '@/test/sqljs';

import {
  decodeEncounterForm,
  encodeEncounterForm,
  EncounterFormConflict,
  type EncounterFormDocument,
  type EncounterFormMode,
} from './form-draft';
import {
  commitEncounterFormDraft,
  discardEncounterFormDraft,
  encounterFormQuery,
  encounterFormSeed,
  inspectEncounterForm,
  replaceEncounterFormDraft,
  saveEncounterFormDraft,
} from './form-draft-queries';
import { dischargeDecision, dischargeEncounter, dischargeWorkQuery, openEncounter, updateEncounter } from './queries';

jest.mock('@/db/client', () => jest.requireActual('@/test/db-client'));
jest.mock('@/platform/notifications', () => jest.requireActual('@/test/mocks/notifications'));
let t: TestDatabase;
let patientId: string;
let id: string;
const now = new Date(2026, 9, 1, 10, 30);
async function document(mode: EncounterFormMode = 'new', target: string | null = null): Promise<EncounterFormDocument> {
  return encounterFormSeed(await encounterFormQuery(mode, patientId, target), mode, target, now).document;
}
async function dischargeDocument(target: string): Promise<Extract<EncounterFormDocument, { mode: 'discharge' }>> {
  const doc = await document('discharge', target);
  if (doc.mode !== 'discharge') throw new Error('test mode');
  return doc;
}
const stored = () => t.db.select().from(encounterFormDrafts).where(eq(encounterFormDrafts.id, id)).get()!;
const episodes = () => t.db.select().from(encounters).all();
function save(doc: EncounterFormDocument, revision = 0, target: string | null = null) {
  return saveEncounterFormDraft(id, doc.mode, patientId, target, doc, revision);
}
async function commit(doc: EncounterFormDocument, revision = 1, target: string | null = null) {
  const work = doc.mode === 'discharge' && target !== null ? await dischargeWorkQuery(patientId, target) : undefined;
  return commitEncounterFormDraft(id, doc.mode, patientId, target, revision, doc, now, work);
}
function setText(doc: EncounterFormDocument, text: string) {
  if (doc.mode === 'discharge') doc.fields.outcomeNotes = text;
  else doc.fields.ward = text;
}
beforeEach(async () => {
  t = useTestDatabase(await createTestDatabase());
  patientId = await createPatient({ firstName: 'Synthetic', lastName: 'Episode', status: 'outpatient' });
  id = newId();
});

describe('unpublished episode input on migrated SQLite', () => {
  it('retains the draft when the discharge minute predates admission or an open order', async () => {
    const target = await openEncounter({ patientId, kind: 'admission', admittedAt: new Date(now.getTime() + 30000) });
    const doc = await dischargeDocument(target);
    doc.fields.date.clockText = '10:29';
    await save(doc, 0, target);
    await expect(commit(doc, 1, target)).rejects.toThrow('پیش از پذیرش');
    expect(stored().deletedAt).toBeNull();
    expect(episodes()[0]?.isActive).toBe(true);
    doc.fields.date.clockText = '10:30';
    const order = await createOrder({
      patientId,
      kind: 'drug',
      name: 'Synthetic future',
      startAt: new Date(now.getTime() + 60000),
    });
    const work = await dischargeWorkQuery(patientId, target);
    doc.fields.workDecisions = [dischargeDecision(work[0]!, 'end')];
    await save(doc, 1, target);
    await expect(commit(doc, 2, target)).rejects.toThrow('شروع یک دستور');
    expect(t.db.select().from(orders).where(eq(orders.id, order)).get()?.status).toBe('active');
    expect(stored().deletedAt).toBeNull();
    expect(episodes()[0]?.isActive).toBe(true);
  });
  it('does not treat assumed noon as a known time but refuses a later admission date on edit', async () => {
    const target = await openEncounter({
      patientId,
      kind: 'admission',
      admittedAt: new Date(2026, 9, 1, 12, 1),
      admittedAtHasTime: false,
    });
    await commit(await dischargeDocument(target), 0, target);
    await expect(updateEncounter(target, { admittedAt: new Date(2026, 9, 2, 12, 1) })).rejects.toThrow('پیش از پذیرش');
    expect(episodes()[0]?.dischargedAt).toEqual(now);
  });
  it('requires the current discharge work and keeps tasks, consults and follow-ups open', async () => {
    const old = await openEncounter({ patientId, kind: 'admission', admittedAt: now });
    const oldOrder = await createOrder({ patientId, kind: 'drug', name: 'Synthetic old order' });
    await createTask({ patientId, encounterId: old, title: 'Synthetic historical task' });
    const target = await openEncounter({ patientId, kind: 'admission', admittedAt: now });
    const order = await createOrder({
      patientId,
      kind: 'drug',
      name: 'Synthetic current order',
      startAt: now,
      dose: '1 g',
      route: 'IV',
      frequency: 'Q12H',
    });
    const task = await createTask({ patientId, title: 'Synthetic patient-level task' });
    const consult = await createConsult({ patientId, encounterId: target, reason: 'Synthetic open consult' });
    const followup = await createFollowUp({
      patientId,
      dueAt: now,
      reason: 'Synthetic pending follow-up',
      channel: 'lab',
      priority: 'normal',
    });
    const work = await dischargeWorkQuery(patientId, target);
    expect(work).toHaveLength(4);
    expect(work).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ kind: 'order', id: order, title: 'Synthetic current order', detail: '1 g IV Q12H' }),
        expect.objectContaining({ kind: 'task', id: task, title: 'Synthetic patient-level task' }),
        expect.objectContaining({ kind: 'consult', id: consult, title: 'Synthetic open consult' }),
        expect.objectContaining({
          kind: 'followup',
          id: followup,
          title: 'Synthetic pending follow-up',
          detail: 'waiting',
          dueAt: now,
        }),
      ]),
    );
    const doc = await dischargeDocument(target);
    doc.fields.workDecisions = work.map((item) => dischargeDecision(item, item.kind === 'order' ? 'end' : 'keep'));
    await expect(commitEncounterFormDraft(id, 'discharge', patientId, target, 0, doc, now)).rejects.toThrow(
      'کارهای باز تغییر کرده‌اند',
    );
    expect(episodes().find((row) => row.id === target)?.isActive).toBe(true);
    const originalFollowUp = t.db.select().from(followUps).where(eq(followUps.id, followup)).get()!;
    await changeFollowUpResultStage(originalFollowUp, 'received', originalFollowUp.updatedAt);
    await expect(commitEncounterFormDraft(id, 'discharge', patientId, target, 0, doc, now, work)).rejects.toThrow(
      'کارهای باز تغییر کرده‌اند',
    );
    const reviewedWork = await dischargeWorkQuery(patientId, target);
    // A refreshed preview alone must not authorize the old choice, even at the same timestamp.
    await expect(
      commitEncounterFormDraft(id, 'discharge', patientId, target, 0, doc, now, reviewedWork),
    ).rejects.toThrow('کارهای باز تغییر کرده‌اند');
    expect(episodes().find((row) => row.id === target)?.isActive).toBe(true);
    doc.fields.workDecisions = reviewedWork.map((item) =>
      dischargeDecision(item, item.kind === 'order' ? 'end' : 'keep'),
    );
    expect(reviewedWork).toContainEqual(
      expect.objectContaining({ id: followup, detail: 'received', changedAt: originalFollowUp.updatedAt }),
    );
    await expect(commitEncounterFormDraft(id, 'discharge', patientId, target, 0, doc, now, reviewedWork)).resolves.toBe(
      target,
    );
    expect(t.db.select().from(orders).where(eq(orders.id, order)).get()?.status).toBe('completed');
    expect(t.db.select().from(orders).where(eq(orders.id, oldOrder)).get()?.status).toBe('active');
    expect(t.db.select().from(tasks).where(eq(tasks.id, task)).get()?.status).toBe('open');
    expect(t.db.select().from(consultations).where(eq(consultations.id, consult)).get()?.status).toBe('pending');
    expect(t.db.select().from(followUps).where(eq(followUps.id, followup)).get()).toMatchObject({
      status: 'pending',
      resultStage: 'received',
    });
  });
  it('loads older discharge drafts without per-item choices as an empty decision list', async () => {
    const target = await openEncounter({ patientId, kind: 'admission', admittedAt: now });
    const doc = await dischargeDocument(target);
    const legacy = JSON.parse(encodeEncounterForm(doc)) as {
      initial: Record<string, unknown>;
      fields: Record<string, unknown>;
    };
    delete legacy.initial.workDecisions;
    delete legacy.fields.workDecisions;
    expect(decodeEncounterForm(JSON.stringify(legacy))).toMatchObject({
      initial: { workDecisions: [] },
      fields: { workDecisions: [] },
    });
  });
  it('requires a decision for every open order, task, consult and follow-up before discharge', async () => {
    const target = await openEncounter({ patientId, kind: 'admission', admittedAt: now });
    const task = await createTask({ patientId, encounterId: target, title: 'Synthetic pending task' });
    const order = await createOrder({ patientId, kind: 'drug', name: 'Synthetic active order' });
    const work = await dischargeWorkQuery(patientId, target);
    const doc = await dischargeDocument(target);
    await expect(commitEncounterFormDraft(id, 'discharge', patientId, target, 0, doc, now, work)).rejects.toThrow(
      'برای هر دستور بستری',
    );
    expect(episodes().find((row) => row.id === target)?.isActive).toBe(true);
    expect(t.db.select().from(tasks).where(eq(tasks.id, task)).get()?.status).toBe('open');
    expect(t.db.select().from(orders).where(eq(orders.id, order)).get()?.status).toBe('active');
  });
  it('converts a dated task, hands off a follow-up and cancels a consult atomically', async () => {
    const target = await openEncounter({ patientId, kind: 'admission', admittedAt: now });
    const dueAt = new Date(now.getTime() + 3600000);
    const task = await createTask({
      patientId,
      encounterId: target,
      title: 'Synthetic repeat test',
      dueAt,
      priority: 'high',
      reminderEnabled: true,
    });
    const consult = await createConsult({ patientId, encounterId: target, reason: 'Synthetic specialist review' });
    const followup = await createFollowUp({
      patientId,
      dueAt,
      reason: 'Synthetic pending result',
      channel: 'lab',
      priority: 'normal',
    });
    const followupToCancel = await createFollowUp({
      patientId,
      dueAt,
      reason: 'Synthetic result to cancel',
      channel: 'call',
      priority: 'low',
    });
    const work = await dischargeWorkQuery(patientId, target);
    const doc = await dischargeDocument(target);
    doc.fields.workDecisions = [
      dischargeDecision(
        work.find((row) => row.kind === 'task' && row.id === task)!,
        'convert',
      ),
      dischargeDecision(
        work.find((row) => row.kind === 'consult' && row.id === consult)!,
        'cancel',
      ),
      dischargeDecision(
        work.find((row) => row.kind === 'followup' && row.id === followup)!,
        'handoff',
      ),
      dischargeDecision(
        work.find((row) => row.kind === 'followup' && row.id === followupToCancel)!,
        'cancel',
      ),
    ];
    await commitEncounterFormDraft(id, 'discharge', patientId, target, 0, doc, now, work);
    const savedTask = t.db.select().from(tasks).where(eq(tasks.id, task)).get()!;
    expect(savedTask).toMatchObject({ status: 'cancelled', completedAt: now });
    expect(savedTask.reminderRevision).toBeGreaterThan(0);
    const converted = t.db
      .select()
      .from(followUps)
      .all()
      .find((row) => row.reason === 'Synthetic repeat test')!;
    expect(converted).toMatchObject({
      patientId,
      encounterId: null,
      dueAt,
      reason: 'Synthetic repeat test',
      channel: 'other',
      priority: 'high',
      status: 'pending',
    });
    expect(t.db.select().from(consultations).where(eq(consultations.id, consult)).get()).toMatchObject({
      status: 'cancelled',
      encounterId: target,
    });
    expect(t.db.select().from(followUps).where(eq(followUps.id, followup)).get()).toMatchObject({
      status: 'pending',
      encounterId: null,
    });
    expect(t.db.select().from(followUps).where(eq(followUps.id, followupToCancel)).get()).toMatchObject({
      status: 'cancelled',
      completedAt: now,
    });
    expect(
      t.db.select().from(followUps).where(eq(followUps.id, followupToCancel)).get()!.reminderRevision,
    ).toBeGreaterThan(0);
    expect(t.db.select().from(auditLog).where(eq(auditLog.action, 'encounter.workDisposition')).all()).toHaveLength(4);
  });
  it('requires a fresh preview after an existing task changes while retaining the written discharge draft', async () => {
    const target = await openEncounter({ patientId, kind: 'admission', admittedAt: now });
    const task = await createTask({ patientId, encounterId: target, title: 'Synthetic old deadline', dueAt: now });
    const shown = await dischargeWorkQuery(patientId, target);
    const doc = await dischargeDocument(target);
    doc.fields.workDecisions = [dischargeDecision(shown[0]!, 'cancel')];
    setText(doc, 'Keep original draft');
    await save(doc, 0, target);
    await updateTask(task, { title: 'Synthetic new deadline', dueAt: new Date(now.getTime() + 3600000) });
    await expect(commitEncounterFormDraft(id, 'discharge', patientId, target, 1, doc, now, shown)).rejects.toThrow(
      'کارهای باز تغییر کرده‌اند',
    );
    expect(episodes()[0]?.isActive).toBe(true);
    expect(stored()).toMatchObject({ revision: 1, deletedAt: null, body: encodeEncounterForm(doc) });
    const current = await dischargeWorkQuery(patientId, target);
    await expect(commit(doc, 1, target)).rejects.toThrow('کارهای باز تغییر کرده‌اند');
    expect(t.db.select().from(tasks).where(eq(tasks.id, task)).get()?.status).toBe('open');
    doc.fields.workDecisions = current.map((item) => dischargeDecision(item, item.kind === 'order' ? 'end' : 'keep'));
    await save(doc, 1, target);
    await expect(commit(doc, 2, target)).resolves.toBe(target);
    expect(t.db.select().from(tasks).where(eq(tasks.id, task)).get()?.status).toBe('open');
  });
  it('rejects an old choice after a same-timestamp dose correction to the same order', async () => {
    const target = await openEncounter({ patientId, kind: 'admission', admittedAt: now });
    const order = await createOrder({ patientId, kind: 'drug', name: 'Synthetic correction', dose: '1 g' });
    const doc = await dischargeDocument(target);
    const [before] = await dischargeWorkQuery(patientId, target);
    doc.fields.workDecisions = [dischargeDecision(before!, 'end')];
    t.db.update(orders).set({ dose: '2 g' }).where(eq(orders.id, order)).run();
    await expect(commit(doc, 0, target)).rejects.toThrow('کارهای باز تغییر کرده‌اند');
    expect(episodes()[0]?.isActive).toBe(true);
    expect(t.db.select().from(orders).where(eq(orders.id, order)).get()?.status).toBe('active');
  });
  it('rolls back every disposition if discharge itself fails', async () => {
    const target = await openEncounter({ patientId, kind: 'admission', admittedAt: now });
    const dueAt = new Date(now.getTime() + 3600000);
    const task = await createTask({ patientId, encounterId: target, title: 'Synthetic conversion', dueAt });
    const order = await createOrder({ patientId, kind: 'drug', name: 'Synthetic order', startAt: now });
    const consult = await createConsult({ patientId, encounterId: target, reason: 'Synthetic consult' });
    const followup = await createFollowUp({
      patientId,
      dueAt,
      reason: 'Synthetic follow-up',
      channel: 'call',
      priority: 'normal',
    });
    const work = await dischargeWorkQuery(patientId, target);
    const doc = await dischargeDocument(target);
    doc.fields.workDecisions = [
      dischargeDecision(
        work.find((row) => row.kind === 'task' && row.id === task)!,
        'convert',
      ),
      dischargeDecision(
        work.find((row) => row.kind === 'order' && row.id === order)!,
        'end',
      ),
      dischargeDecision(
        work.find((row) => row.kind === 'consult' && row.id === consult)!,
        'cancel',
      ),
      dischargeDecision(
        work.find((row) => row.kind === 'followup' && row.id === followup)!,
        'cancel',
      ),
    ];
    t.sqlite.exec(
      "CREATE TRIGGER reject_discharge BEFORE UPDATE OF is_active ON encounters BEGIN SELECT RAISE(ABORT, 'synthetic'); END;",
    );
    await expect(commitEncounterFormDraft(id, 'discharge', patientId, target, 0, doc, now, work)).rejects.toThrow(
      'synthetic',
    );
    expect(episodes().find((row) => row.id === target)?.isActive).toBe(true);
    expect(t.db.select().from(tasks).where(eq(tasks.id, task)).get()).toMatchObject({
      status: 'open',
      encounterId: target,
    });
    expect(t.db.select().from(orders).where(eq(orders.id, order)).get()).toMatchObject({
      status: 'active',
      encounterId: target,
    });
    expect(t.db.select().from(consultations).where(eq(consultations.id, consult)).get()).toMatchObject({
      status: 'pending',
      encounterId: target,
    });
    expect(t.db.select().from(followUps).where(eq(followUps.id, followup)).get()).toMatchObject({
      status: 'pending',
      encounterId: target,
    });
    expect(t.db.select().from(followUps).all()).toHaveLength(1);
    expect(t.db.select().from(auditLog).where(eq(auditLog.action, 'encounter.workDisposition')).all()).toHaveLength(0);
  });
  it('records one discharge action when publication is retried with the same token', async () => {
    const target = await openEncounter({ patientId, kind: 'admission', admittedAt: now });
    const doc = await dischargeDocument(target);
    setText(doc, 'Outcome');
    await save(doc, 0, target);
    await commit(doc, 1, target);
    await commit(doc, 1, target);
    expect(t.db.select().from(auditLog).where(eq(auditLog.action, 'encounter.discharged')).all()).toHaveLength(1);
  });
  it('does not acknowledge different input as a replay of an already published draft', async () => {
    const doc = await document();
    setText(doc, 'Published value');
    await save(doc);
    await commit(doc);
    setText(doc, 'Different value');
    await expect(commit(doc)).rejects.toBeInstanceOf(EncounterFormConflict);
    expect(episodes()).toHaveLength(1);
    expect(episodes()[0]!.ward).toBe('Published value');
  });
  it('refuses a mismatched scope during inspection, replacement and discard', async () => {
    const doc = await document();
    setText(doc, 'Keep exact input');
    await save(doc);
    const compared = await inspectEncounterForm('new', patientId, null, id, now);
    t.db
      .update(encounterFormDrafts)
      .set({ scopeKey: 'new:another-context' })
      .where(eq(encounterFormDrafts.id, id))
      .run();
    await expect(inspectEncounterForm('new', patientId, null, id, now)).rejects.toThrow();
    await expect(replaceEncounterFormDraft(id, 'new', patientId, null, doc, compared)).rejects.toThrow();
    await expect(discardEncounterFormDraft(id, 'new', patientId, null, 1)).rejects.toThrow();
    expect(stored()).toMatchObject({ deletedAt: null, body: encodeEncounterForm(doc), revision: 1 });
    expect(episodes()).toEqual([]);
  });
  it('creates nothing for an untouched form; an explicit valid Add creates one token and episode', async () => {
    const doc = await document();
    expect(await save(doc)).toBe(0);
    expect(episodes()).toEqual([]);
    expect(t.db.select().from(encounterFormDrafts).all()).toEqual([]);
    const ids = await Promise.all([commit(doc, 0), commit(doc, 0)]);
    expect(ids[0]).toBe(ids[1]);
    expect(episodes()).toHaveLength(1);
    expect(stored()).toMatchObject({ revision: 1, committedEncounterId: ids[0] });
    expect(stored().deletedAt).not.toBeNull();
  });
  it.each(['new', 'edit', 'discharge'] as const)(
    'retains exact invalid %s input without changing clinical state',
    async (mode) => {
      const target = mode === 'new' ? null : await openEncounter({ patientId, kind: 'admission', admittedAt: now });
      const before = episodes();
      const doc = await document(mode, target);
      setText(doc, 'Exact raw text\nnot yet published');
      doc.fields.date = { dateText: '1405/07/', clockText: '2:', customOpen: true };
      expect(await save(doc, 0, target)).toBe(1);
      expect(decodeEncounterForm(stored().body)).toEqual(doc);
      await expect(commit(doc, 1, target)).rejects.toThrow('تاریخ');
      expect(episodes()).toEqual(before);
      doc.fields.date.dateText = '1405/07/09';
      await save(doc, 1, target);
      await expect(commit(doc, 2, target)).rejects.toThrow('ساعت');
      expect(episodes()).toEqual(before);
      expect(stored().deletedAt).toBeNull();
    },
  );
  it('publishes an explicitly unknown hour as 12:01 without validating a hidden partial clock', async () => {
    const doc = await document();
    if (doc.mode !== 'new') throw new Error('test mode');
    doc.fields.hourKnown = false;
    doc.fields.date.clockText = '2:';
    doc.fields.chiefComplaint = 'Synthetic complaint';
    await save(doc);
    await commit(doc);
    expect(episodes()[0]).toMatchObject({ admittedAtHasTime: false, chiefComplaint: 'Synthetic complaint' });
    expect(episodes()[0]!.admittedAt!.getHours()).toBe(12);
    expect(episodes()[0]!.admittedAt!.getMinutes()).toBe(1);
  });
  it.each(['new', 'edit', 'discharge'] as const)(
    'rolls back %s effects when draft retirement fails, then retries once',
    async (mode) => {
      const old = await openEncounter({ patientId, kind: 'admission', ward: 'Old ward', admittedAt: now });
      const target = mode === 'new' ? null : old;
      const doc = await document(mode, target);
      setText(doc, 'New raw value');
      await save(doc, 0, target);
      const before = episodes();
      const patient = t.db.select().from(patients).get();
      t.sqlite.exec(
        "CREATE TRIGGER fail_retire BEFORE UPDATE ON encounter_form_drafts BEGIN SELECT RAISE(ABORT, 'synthetic failure'); END;",
      );
      await expect(commit(doc, 1, target)).rejects.toThrow();
      expect(episodes()).toEqual(before);
      expect(t.db.select().from(patients).get()).toEqual(patient);
      expect(stored()).toMatchObject({ revision: 1, deletedAt: null, committedEncounterId: null });
      t.sqlite.exec('DROP TRIGGER fail_retire');
      const ids = await Promise.all([commit(doc, 1, target), commit(doc, 1, target)]);
      expect(ids[0]).toBe(ids[1]);
      expect(episodes()).toHaveLength(mode === 'new' ? 2 : 1);
    },
  );
  it('refuses a changed active context before a new episode supersedes it', async () => {
    const doc = await document();
    setText(doc, 'My ward');
    await save(doc);
    const other = await openEncounter({ patientId, kind: 'emergency', ward: 'Later admission', admittedAt: now });
    await expect(commit(doc)).rejects.toBeInstanceOf(EncounterFormConflict);
    expect(episodes()).toHaveLength(1);
    expect(episodes()[0]).toMatchObject({ id: other, isActive: true });
    const compared = await inspectEncounterForm('new', patientId, null, id, now);
    const kept = await replaceEncounterFormDraft(id, 'new', patientId, null, doc, compared);
    await commit(kept.document, kept.revision);
    expect(episodes()).toHaveLength(2);
    expect(episodes().find((row) => row.id === other)?.isActive).toBe(false);
  });
  it('refuses overwriting an intervening correction until its clinical basis has been compared', async () => {
    const target = await openEncounter({ patientId, kind: 'admission', ward: 'Initial', admittedAt: now });
    const doc = await document('edit', target);
    setText(doc, 'Mine');
    await save(doc, 0, target);
    await updateEncounter(target, { ward: 'Stored elsewhere' });
    await expect(commit(doc, 1, target)).rejects.toThrow();
    expect(episodes()[0]!.ward).toBe('Stored elsewhere');
    const compared = await inspectEncounterForm('edit', patientId, target, id, now);
    await updateEncounter(target, { ward: 'Changed after comparison' });
    await expect(replaceEncounterFormDraft(id, 'edit', patientId, target, doc, compared)).rejects.toThrow();
    const fresh = await inspectEncounterForm('edit', patientId, target, id, now);
    const kept = await replaceEncounterFormDraft(id, 'edit', patientId, target, doc, fresh);
    await commit(kept.document, kept.revision, target);
    expect(episodes()[0]!.ward).toBe('Mine');
  });
  it('does not discharge a superseded episode or a different patient supplied by a stale route', async () => {
    const target = await openEncounter({ patientId, kind: 'admission', admittedAt: now });
    const doc = await dischargeDocument(target);
    setText(doc, 'Outcome draft');
    await save(doc, 0, target);
    await openEncounter({ patientId, kind: 'admission', admittedAt: now });
    await expect(commit(doc, 1, target)).rejects.toThrow();
    const other = await createPatient({ firstName: 'Other', lastName: 'Synthetic' });
    expect(await encounterFormQuery('edit', other, target)).toMatchObject([{ target: null }]);
    await expect(commitEncounterFormDraft(id, 'discharge', other, target, 1, doc, now)).rejects.toThrow();
    expect(t.db.select().from(patients).where(eq(patients.id, patientId)).get()?.status).toBe('admitted');
  });
  it('retains the loaded final raw input after soft deletion but never publishes or revives it', async () => {
    const target = await openEncounter({ patientId, kind: 'admission', admittedAt: now });
    const doc = await document('edit', target);
    setText(doc, 'First');
    await save(doc, 0, target);
    await deletePatient(patientId);
    setText(doc, 'Final exact text');
    await save(doc, 1, target);
    await expect(commit(doc, 2, target)).rejects.toThrow();
    expect(decodeEncounterForm(stored().body).fields).toMatchObject({ ward: 'Final exact text' });
    expect(t.db.select().from(patients).get()?.deletedAt).not.toBeNull();
    expect(episodes()[0]?.deletedAt).toBeNull();
  });
  it('separates scopes, refuses stale writers/comparisons and soft-discards only the matching revision', async () => {
    const doc = await document();
    setText(doc, 'Private test text');
    await save(doc);
    await expect(saveEncounterFormDraft(newId(), 'new', patientId, null, doc, 0)).rejects.toThrow();
    const compared = await inspectEncounterForm('new', patientId, null, id, now);
    setText(doc, 'Intervening');
    await save(doc, 1);
    await expect(replaceEncounterFormDraft(id, 'new', patientId, null, doc, compared)).rejects.toThrow();
    await expect(discardEncounterFormDraft(id, 'new', patientId, null, 1)).rejects.toThrow();
    await discardEncounterFormDraft(id, 'new', patientId, null, 2);
    expect(stored().deletedAt).not.toBeNull();
    expect(episodes()).toEqual([]);
    const log = t.db.select().from(auditLog).where(eq(auditLog.action, 'encounter.draftDiscarded')).get()!;
    expect(log.entityId).toBe(id);
    expect(JSON.stringify(log)).not.toContain('Intervening');
    await expect(save(doc, 3)).rejects.toThrow();
  });
  it('refuses unreadable versions and deleted destinations without rewriting the stored body', async () => {
    const doc = await document();
    setText(doc, 'Before');
    await save(doc);
    const corrupt = JSON.stringify({ ...doc, version: 2 });
    t.db.update(encounterFormDrafts).set({ body: corrupt }).where(eq(encounterFormDrafts.id, id)).run();
    await expect(save(doc, 1)).rejects.toThrow('قابل خواندن');
    await expect(commit(doc)).rejects.toThrow('قابل خواندن');
    expect(stored().body).toBe(corrupt);
    t.db
      .update(encounterFormDrafts)
      .set({ body: encodeEncounterForm(doc) })
      .where(eq(encounterFormDrafts.id, id))
      .run();
    const target = await commit(doc);
    t.db.update(encounters).set(softDelete()).where(eq(encounters.id, target)).run();
    await expect(commit(doc)).rejects.toThrow();
    expect(episodes()).toHaveLength(1);
  });
  it('retains a discharge draft when the episode was already clinically closed', async () => {
    const target = await openEncounter({ patientId, kind: 'admission', admittedAt: now });
    const doc = await dischargeDocument(target);
    setText(doc, 'Retained');
    await save(doc, 0, target);
    await dischargeEncounter(target, { dischargedAt: now, dischargeType: 'improved', nextStatus: 'discharged' });
    await expect(commit(doc, 1, target)).rejects.toThrow();
    const comparison = await inspectEncounterForm('discharge', patientId, target, id, now);
    await expect(replaceEncounterFormDraft(id, 'discharge', patientId, target, doc, comparison)).rejects.toThrow();
    expect(stored().deletedAt).toBeNull();
  });
  it.each([false, true])(
    'accepts current/older backup table sets without losing compatibility (old=%s)',
    async (old) => {
      const doc = await document();
      setText(doc, 'Backup raw');
      doc.fields.date.clockText = '2:';
      await save(doc);
      const path = `/episode-${newId()}.db`;
      t.conn.execSync(`VACUUM INTO '${path}'`);
      t.conn.execSync(`ATTACH DATABASE '${path}' AS source;`);
      if (old) t.conn.execSync('DROP TABLE source.encounter_form_drafts;');
      t.conn.execSync('PRAGMA foreign_keys = OFF;');
      importTables(t.conn, 'source');
      t.conn.execSync('PRAGMA foreign_keys = ON;');
      expect(t.db.select().from(encounterFormDrafts).all()).toHaveLength(old ? 0 : 1);
      if (!old) expect(decodeEncounterForm(stored().body)).toEqual(doc);
      expect(t.conn.getAllSync('PRAGMA foreign_key_check;')).toEqual([]);
    },
  );
});

it('edits a ward on an undated intake without fabricating an admission date', async () => {
  const target = await openEncounter({ patientId, kind: 'admission', admittedAt: null, admittedAtHasTime: false });
  const doc = await document('edit', target);
  setText(doc, 'New Ward');
  await save(doc, 0, target);
  await commit(doc, 1, target);
  expect(episodes()[0]).toMatchObject({ ward: 'New Ward', admittedAt: null, admittedAtHasTime: false });
  const partial = await document('edit', target);
  id = newId();
  partial.fields.date.dateText = '14/';
  await expect(commit(partial, 0, target)).rejects.toThrow();
});
