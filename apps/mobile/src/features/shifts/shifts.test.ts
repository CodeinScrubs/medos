import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import { tablesOf } from '@/db/query-tables';
import { auditLog, encounters, shiftPatients, shifts } from '@/db/schema';
import { createNote, deleteNote, latestPatientNoteQuery, patientNotesQuery } from '@/features/notes/queries';
import { datasetGeneration, reserveDatasetReplacement } from '@/lib/dataset-write';
import { useTestDatabase } from '@/test/db-client';
import { createTestDatabase, type TestDatabase } from '@/test/sqljs';

import {
  addPatientToShift,
  addAdmittedPatientsToShift,
  admittedForShiftQuery,
  activeShiftQuery,
  activeShiftWorkspaceQuery,
  deleteShift,
  endShift,
  removePatientFromShift,
  saveShiftPatientText,
  reorderShiftPatients,
  setShiftPatientReviewed,
  shiftHistoryPatientsQuery,
  shiftQuery,
  shiftsQuery,
  shiftPatientsQuery,
  shiftCandidatesQuery,
  shiftProgress,
  startShift,
  updateShiftPatient,
} from './queries';
import { deleteEncounter, dischargeEncounter, openEncounter } from '../encounters/queries';
import { createPatient, deletedPatientsQuery, deletePatient, updatePatient } from '../patients/queries';
import { createTask, setTaskStatus, tasksQuery } from '../tasks/queries';

jest.mock('@/db/client', () => jest.requireActual('@/test/db-client'));
jest.mock('@/platform/notifications', () => jest.requireActual('@/test/mocks/notifications'));

let t: TestDatabase;
let patientId: string;

beforeEach(async () => {
  t = useTestDatabase(await createTestDatabase());
  patientId = await createPatient({ firstName: 'سارا', lastName: 'احمدی', status: 'outpatient' });
});

describe('a shift', () => {
  it('reads one complete active workspace and watches every joined table', async () => {
    expect(await activeShiftWorkspaceQuery()).toEqual([]);
    const old = await startShift();
    await addPatientToShift(old, patientId);
    const current = await startShift();
    const empty = await activeShiftWorkspaceQuery();
    expect(empty).toHaveLength(1);
    expect(empty[0]?.shift.id).toBe(current);
    expect(empty[0]?.member).toBeNull();
    const episode = await openEncounter({ patientId, kind: 'admission', ward: 'CURRENT' });
    const member = await addPatientToShift(current, patientId);
    const [row] = await activeShiftWorkspaceQuery();
    expect(row?.shift.id).toBe(current);
    expect(row?.member?.id).toBe(member);
    expect(row?.patient?.id).toBe(patientId);
    expect(row?.encounter?.id).toBe(episode);
    expect(tablesOf(activeShiftWorkspaceQuery())).toEqual([
      'shifts',
      'shift_patients',
      'patients',
      'encounters',
      'tasks',
    ]);
    await deleteEncounter(episode);
    expect((await activeShiftWorkspaceQuery())[0]?.encounter).toBeNull();
    await deletePatient(patientId);
    expect((await activeShiftWorkspaceQuery())[0]?.shift.id).toBe(current);
    expect((await activeShiftWorkspaceQuery())[0]?.patient).toBeNull();
    await endShift(current);
    expect(await activeShiftWorkspaceQuery()).toEqual([]);
  });

  it('requires review of a new episode without changing the prior shift or handoff', async () => {
    const first = await openEncounter({ patientId, kind: 'admission', ward: 'PICU' });
    const previousShift = await startShift();
    await setShiftPatientReviewed(await addPatientToShift(previousShift, patientId), true, first);
    const shift = await startShift();
    const id = await addPatientToShift(shift, patientId);
    await updateShiftPatient(id, { handoffNote: 'Retain this note' });
    await setShiftPatientReviewed(id, true, first);
    const next = await openEncounter({ patientId, kind: 'admission', ward: 'Ward' });
    expect((await activeShiftWorkspaceQuery())[0]).toMatchObject({
      member: { id, reviewedAt: null, encounterId: first, handoffNote: 'Retain this note' },
      encounter: { id: next },
    });
    expect((await shiftHistoryPatientsQuery(previousShift))[0]?.member.reviewedAt).toBeInstanceOf(Date);
    await expect(setShiftPatientReviewed(id, true, first)).rejects.toThrow();
    await setShiftPatientReviewed(id, true, next);
    expect((await activeShiftWorkspaceQuery())[0]?.member?.reviewedAt).toBeInstanceOf(Date);
  });

  it('rolls back admission and review together if resetting the review fails', async () => {
    const shift = await startShift();
    const id = await addPatientToShift(shift, patientId);
    await setShiftPatientReviewed(id, true, null);
    t.sqlite.exec(
      "CREATE TRIGGER reject_reset BEFORE UPDATE OF reviewed_at ON shift_patients BEGIN SELECT RAISE(ABORT, 'synthetic'); END;",
    );
    await expect(openEncounter({ patientId, kind: 'admission' })).rejects.toThrow();
    expect(t.db.select().from(encounters).all()).toEqual([]);
    expect((await activeShiftWorkspaceQuery())[0]?.member?.reviewedAt).toBeInstanceOf(Date);
  });

  it('projects only the next open standing or current-episode task for this shift, without duplicate patients', async () => {
    const otherShift = await startShift();
    const shift = await startShift();
    const episode = await openEncounter({ patientId, kind: 'admission' });
    await addPatientToShift(shift, patientId);
    const standing = await createTask({ patientId, title: 'Standing task', priority: 'low' });
    const current = await createTask({ patientId, encounterId: episode, title: 'Current task', priority: 'high' });
    const other = await createPatient({ firstName: 'Other', lastName: 'Patient' });
    const otherEpisode = await openEncounter({ patientId: other, kind: 'admission' });
    await createTask({ patientId, encounterId: otherEpisode, title: 'Foreign episode', priority: 'high' });
    await createTask({ patientId, shiftId: otherShift, title: 'Other shift', priority: 'high' });
    const rows = await activeShiftWorkspaceQuery();
    expect(rows).toHaveLength(1);
    expect(rows[0]?.nextTask?.id).toBe(current);
    await setTaskStatus(current, 'done');
    expect((await activeShiftWorkspaceQuery())[0]?.nextTask?.id).toBe(standing);
    await setTaskStatus(standing, 'cancelled');
    expect((await activeShiftWorkspaceQuery())[0]?.nextTask).toBeNull();
  });

  it.each(['discharged', 'archived', 'deceased'] as const)(
    'keeps %s records and current members out of intake',
    async (status) => {
      const shift = await startShift();
      expect(shiftCandidatesQuery(null).all()).toHaveLength(0);
      expect(shiftCandidatesQuery(shift).get()?.patient.id).toBe(patientId);
      const other = await createPatient({ firstName: 'Other', lastName: 'Record', status });
      await expect(addPatientToShift(shift, other)).rejects.toThrow();
      await addPatientToShift(shift, patientId);
      expect(shiftCandidatesQuery(shift).all()).toHaveLength(0);
      await updatePatient(patientId, { status: 'followup' });
      expect(shiftCandidatesQuery(shift).all()).toHaveLength(0);
    },
  );

  it.each(['discharged', 'archived', 'deceased'] as const)(
    'hides a manually %s patient without an episode and retains prior-shift work until readmission',
    async (status) => {
      const earlier = await startShift();
      const previousTask = await createTask({ patientId, title: 'Synthetic outstanding task', shiftId: earlier });
      const shift = await startShift();
      const member = await addPatientToShift(shift, patientId);
      await updatePatient(patientId, { status });
      expect(activeShiftWorkspaceQuery().get()).toMatchObject({
        discharged: true,
        nextTask: { id: previousTask, status: 'open' },
      });
      await expect(setShiftPatientReviewed(member, true, null)).rejects.toThrow();

      const episode = await openEncounter({ patientId, kind: 'admission' });
      expect(activeShiftWorkspaceQuery().get()).toMatchObject({
        discharged: false,
        encounter: { id: episode },
        member: { encounterId: null },
        nextTask: null,
      });
    },
  );

  it('persists a checked round order without changing patient, task or encounter data', async () => {
    const shift = await startShift();
    const ids: string[] = [];
    for (let n = 0; n < 40; n++) {
      const id = await createPatient({ firstName: 'Example', lastName: `Patient ${n}` });
      ids.push(await addPatientToShift(shift, id));
    }
    const before = t.sqlite.export();
    await reorderShiftPatients(shift, [...ids].reverse(), ids);
    expect((await shiftPatientsQuery(shift)).map((r) => r.member.id)).toEqual([...ids].reverse());
    expect((await activeShiftWorkspaceQuery()).filter((r) => r.patient)).toHaveLength(40);
    expect(t.sqlite.export()).not.toEqual(before);
    expect((await shiftPatientsQuery(shift)).every((r) => !r.member.reviewedAt && !r.member.deletedAt)).toBe(true);
  });
  it('rejects old review and reorder actions after discharge while preserving the historical slot', async () => {
    const shift = await startShift();
    const episode = await openEncounter({ patientId, kind: 'admission' });
    const departing = await addPatientToShift(shift, patientId, { shiftSummary: 'Synthetic handoff' });
    const other = await createPatient({ firstName: 'Synthetic', lastName: 'Second member' });
    const next = await addPatientToShift(shift, other);
    const more = await createPatient({ firstName: 'Synthetic', lastName: 'Third member' });
    const last = await addPatientToShift(shift, more);
    await dischargeEncounter(episode, {
      dischargedAt: new Date(),
      dischargeType: 'improved',
      nextStatus: 'discharged',
    });
    await expect(setShiftPatientReviewed(departing, true, episode)).rejects.toThrow('دیده‌شدن ثبت نشد');
    await expect(reorderShiftPatients(shift, [last, next, departing], [departing, next, last])).rejects.toThrow();
    await reorderShiftPatients(shift, [last, next], [next, last]);
    const history = await shiftHistoryPatientsQuery(shift);
    expect(history.map((row) => row.member.id)).toEqual([departing, last, next]);
    expect(history[0]?.member).toMatchObject({
      encounterId: episode,
      shiftSummary: 'Synthetic handoff',
      reviewedAt: null,
    });
  });

  it('rejects an incomplete, duplicate, foreign or stale order atomically', async () => {
    const shift = await startShift();
    const first = await addPatientToShift(shift, patientId);
    const secondId = await createPatient({ firstName: 'Second', lastName: 'Patient' });
    const second = await addPatientToShift(shift, secondId);
    const before = await shiftPatientsQuery(shift);
    for (const invalid of [[first], [first, first], [first, 'foreign']])
      await expect(reorderShiftPatients(shift, invalid, [first, second])).rejects.toThrow();
    await expect(reorderShiftPatients(shift, [second, first], [second, first])).rejects.toThrow();
    expect(await shiftPatientsQuery(shift)).toEqual(before);
    const token = datasetGeneration();
    const replacement = reserveDatasetReplacement();
    replacement.committed();
    replacement.release();
    await expect(reorderShiftPatients(shift, [second, first], [first, second], token)).rejects.toThrow();
    expect(await shiftPatientsQuery(shift)).toEqual(before);
    await endShift(shift);
    await expect(reorderShiftPatients(shift, [second, first], [first, second])).rejects.toThrow();
  });

  it('refuses adding a patient or marking reviewed through a stale closed-shift action', async () => {
    const id = await startShift();
    const member = await addPatientToShift(id, patientId);
    await endShift(id);
    const closedAt = (await shiftQuery(id))[0]?.endAt;
    await expect(endShift(id, new Date('2030-01-01'))).rejects.toThrow();
    expect((await shiftQuery(id))[0]?.endAt).toEqual(closedAt);
    await expect(addPatientToShift(id, patientId)).rejects.toThrow();
    await expect(setShiftPatientReviewed(member, true)).rejects.toThrow();
    expect((await shiftPatientsQuery(id))[0]?.member.reviewedAt).toBeNull();
    // Closing a shift must still allow a mounted field's final handoff flush.
    await updateShiftPatient(member, { handoffNote: 'Final handoff' });
    expect((await shiftPatientsQuery(id))[0]?.member.handoffNote).toBe('Final handoff');
  });

  it('rejects reviewed writes for a removed membership or deleted patient instead of reporting success', async () => {
    const id = await startShift();
    const member = await addPatientToShift(id, patientId);
    await removePatientFromShift(member);
    await expect(setShiftPatientReviewed(member, true)).rejects.toThrow();
    const next = await addPatientToShift(id, patientId);
    await deletePatient(patientId);
    await expect(setShiftPatientReviewed(next, true)).rejects.toThrow();
    expect(
      t.db
        .select()
        .from(shiftPatients)
        .all()
        .every((row) => row.reviewedAt === null),
    ).toBe(true);
  });

  it('can browse past the first 30 shifts without reopening any of them', async () => {
    for (let i = 0; i < 32; i += 1) await startShift();
    const active = await activeShiftQuery();
    const preview = await shiftsQuery();
    const all = await shiftsQuery(60);
    expect(preview).toHaveLength(30);
    expect(all).toHaveLength(32);
    expect(all.slice(0, 30)).toEqual(preview);
    expect(await activeShiftQuery()).toEqual(active);
  });

  it('keeps removed handoffs readable without reviving membership or exposing a deleted patient', async () => {
    const id = await startShift({ notes: 'shift note' });
    const memberId = await addPatientToShift(id, patientId);
    await updateShiftPatient(memberId, { shiftSummary: 'summary', handoffNote: 'handoff' });
    await removePatientFromShift(memberId);
    await endShift(id);
    const current = await startShift();
    const [row] = await shiftHistoryPatientsQuery(id);
    expect(row?.member.handoffNote).toBe('handoff');
    expect(row?.member.shiftSummary).toBe('summary');
    expect(row?.member.deletedAt).toBeInstanceOf(Date);
    expect((await shiftQuery(id))[0]?.notes).toBe('shift note');
    expect(await shiftPatientsQuery(id)).toHaveLength(0);
    expect((await activeShiftQuery())[0]?.id).toBe(current);
    await deletePatient(patientId);
    expect((await shiftHistoryPatientsQuery(id))[0]?.patient).toBeNull();
    await deleteShift(id);
    expect(await shiftHistoryPatientsQuery(id)).toHaveLength(0);
  });

  it('is the only open one; starting another closes it', async () => {
    const first = await startShift({ ward: 'داخلی ۲' });
    const second = await startShift({ ward: 'اورژانس' });

    const open = await activeShiftQuery();
    expect(open).toHaveLength(1);
    expect(open[0]?.id).toBe(second);

    const closed = (await t.db.select().from(shifts)).find((s) => s.id === first);
    expect(closed?.isActive).toBe(false);
    expect(closed?.endAt).toBeInstanceOf(Date);
  });

  it('ends without disappearing', async () => {
    const id = await startShift();
    await endShift(id);

    expect(await activeShiftQuery()).toHaveLength(0);
    expect((await t.db.select().from(shifts)).find((s) => s.id === id)?.deletedAt).toBeNull();
  });

  it('carries patients in round order, and picks up their open episode', async () => {
    const encounterId = await openEncounter({ patientId, kind: 'admission', ward: 'CCU' });
    const other = await createPatient({ firstName: 'رضا', lastName: 'کریمی', status: 'outpatient' });
    const shiftId = await startShift();

    await addPatientToShift(shiftId, patientId);
    await addPatientToShift(shiftId, other);

    const rows = await shiftPatientsQuery(shiftId);
    expect(rows.map((r) => r.patient.firstName)).toEqual(['سارا', 'رضا']);
    expect(rows[0]?.member.encounterId).toBe(encounterId);
    expect(rows[0]?.encounter?.ward).toBe('CCU');
    expect(rows[1]?.member.encounterId).toBeNull();
  });

  it('adds a captured ward list atomically in its original order and preserves existing membership', async () => {
    const shiftId = await startShift();
    const firstPatient = await createPatient({ firstName: 'First', lastName: 'Patient', status: 'admitted' });
    const secondPatient = await createPatient({ firstName: 'Second', lastName: 'Patient', status: 'admitted' });
    const thirdPatient = await createPatient({ firstName: 'Third', lastName: 'Patient', status: 'admitted' });
    const firstEpisode = await openEncounter({ patientId: firstPatient, kind: 'admission', ward: 'Ward A' });
    const episode = await openEncounter({ patientId: secondPatient, kind: 'admission', ward: 'PICU' });
    const thirdEpisode = await openEncounter({ patientId: thirdPatient, kind: 'admission', ward: 'Ward B' });
    const existing = await addPatientToShift(shiftId, firstPatient, { shiftSummary: 'Original handoff' });
    const shown = [
      { patientId: firstPatient, encounterId: firstEpisode },
      { patientId: secondPatient, encounterId: episode },
      { patientId: thirdPatient, encounterId: thirdEpisode },
    ];
    const ids = await addAdmittedPatientsToShift(shiftId, shown);
    expect(ids[0]).toBe(existing);
    expect(new Set(ids).size).toBe(3);
    const rows = await shiftPatientsQuery(shiftId);
    expect(rows.map((row) => row.patient.id)).toEqual([firstPatient, secondPatient, thirdPatient]);
    expect(rows[0]?.member.shiftSummary).toBe('Original handoff');
    expect(rows[1]?.member.encounterId).toBe(episode);
    expect(await addAdmittedPatientsToShift(shiftId, shown)).toEqual(ids);
    expect(await shiftPatientsQuery(shiftId)).toHaveLength(3);
  });

  it('refuses a changed admission list without partially adding its still-admitted members', async () => {
    const shiftId = await startShift();
    const first = await createPatient({ firstName: 'First', lastName: 'Patient', status: 'admitted' });
    const second = await createPatient({ firstName: 'Second', lastName: 'Patient', status: 'admitted' });
    await openEncounter({ patientId: first, kind: 'admission', ward: 'Ward A' });
    const secondEpisode = await openEncounter({ patientId: second, kind: 'admission', ward: 'Ward B' });
    const shown = await admittedForShiftQuery();
    await deleteEncounter(secondEpisode);
    expect(shown).toHaveLength(2);
    await expect(addAdmittedPatientsToShift(shiftId, shown)).rejects.toThrow('فهرست بستری‌ها تغییر کرده است');
    expect(await shiftPatientsQuery(shiftId)).toHaveLength(0);
  });

  it('rolls back every new membership when one batch insert fails', async () => {
    const shiftId = await startShift();
    const first = await createPatient({ firstName: 'First', lastName: 'Patient', status: 'admitted' });
    const second = await createPatient({ firstName: 'Second', lastName: 'Patient', status: 'admitted' });
    const firstEpisode = await openEncounter({ patientId: first, kind: 'admission', ward: 'Ward A' });
    const secondEpisode = await openEncounter({ patientId: second, kind: 'admission', ward: 'Ward B' });
    t.sqlite.exec(
      `CREATE TRIGGER reject_second_shift_member BEFORE INSERT ON shift_patients
       WHEN NEW.patient_id = '${second}'
       BEGIN SELECT RAISE(ABORT, 'synthetic batch insert failure'); END;`,
    );
    await expect(
      addAdmittedPatientsToShift(shiftId, [
        { patientId: first, encounterId: firstEpisode },
        { patientId: second, encounterId: secondEpisode },
      ]),
    ).rejects.toThrow('synthetic batch insert failure');
    expect(await shiftPatientsQuery(shiftId)).toHaveLength(0);
  });

  it('does not list the same patient twice', async () => {
    const shiftId = await startShift();
    const first = await addPatientToShift(shiftId, patientId);
    const again = await addPatientToShift(shiftId, patientId);

    expect(again).toBe(first);
    expect(await shiftPatientsQuery(shiftId)).toHaveLength(1);
  });

  it('serializes simultaneous additions without duplicate membership', async () => {
    const shiftId = await startShift();
    const ids = await Promise.all(Array.from({ length: 5 }, () => addPatientToShift(shiftId, patientId)));
    expect(new Set(ids).size).toBe(1);
    expect(await shiftPatientsQuery(shiftId)).toHaveLength(1);
  });

  it('keeps membership when its encounter is deleted, but hides the deleted location', async () => {
    const encounterId = await openEncounter({ patientId, kind: 'admission', ward: 'OLD' });
    const shiftId = await startShift();
    await addPatientToShift(shiftId, patientId);
    await deleteEncounter(encounterId);
    const rows = await shiftPatientsQuery(shiftId);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.encounter).toBeNull();
    expect(rows[0]?.member.encounterId).toBe(encounterId);
  });

  it('refuses linking another patient encounter, including legacy mismatched joins', async () => {
    const other = await createPatient({ firstName: 'Other', lastName: 'Patient' });
    const encounterId = await openEncounter({ patientId: other, kind: 'admission', ward: 'OTHER' });
    const shiftId = await startShift();
    await expect(addPatientToShift(shiftId, patientId, { encounterId })).rejects.toThrow();
    const memberId = await addPatientToShift(shiftId, patientId, { encounterId: null });
    t.sqlite.run('UPDATE shift_patients SET encounter_id = ? WHERE id = ?', [encounterId, memberId]);
    expect((await shiftPatientsQuery(shiftId))[0]?.encounter).toBeNull();
    expect(t.db.select().from(encounters).all()).toHaveLength(1);
  });

  it('refuses new membership for deleted records without inserting a row', async () => {
    const shiftId = await startShift();
    await deleteShift(shiftId);
    await expect(addPatientToShift(shiftId, patientId)).rejects.toThrow();
    const activeId = await startShift();
    await deletePatient(patientId);
    await expect(addPatientToShift(activeId, patientId)).rejects.toThrow();
    expect(t.db.select().from(shiftPatients).all()).toHaveLength(0);
  });

  it('readding a removed patient preserves the old handoff and creates one new membership', async () => {
    const shiftId = await startShift();
    const old = await addPatientToShift(shiftId, patientId, { shiftSummary: 'previous shift summary' });
    await removePatientFromShift(old);
    const ids = await Promise.all([addPatientToShift(shiftId, patientId), addPatientToShift(shiftId, patientId)]);
    expect(ids[0]).toBe(ids[1]);
    expect(ids[0]).not.toBe(old);
    const all = t.db.select().from(shiftPatients).all();
    expect(all).toHaveLength(2);
    expect(all.find((row) => row.id === old)?.shiftSummary).toBe('previous shift summary');
    expect(await shiftPatientsQuery(shiftId)).toHaveLength(1);
  });

  it('tracks who has been seen', async () => {
    const shiftId = await startShift();
    const memberId = await addPatientToShift(shiftId, patientId);
    await addPatientToShift(shiftId, await createPatient({ firstName: 'رضا', lastName: 'کریمی' }));

    await setShiftPatientReviewed(memberId, true);
    expect(shiftProgress(await shiftPatientsQuery(shiftId))).toEqual({ seen: 1, total: 2 });

    await setShiftPatientReviewed(memberId, false);
    expect(shiftProgress(await shiftPatientsQuery(shiftId))).toEqual({ seen: 0, total: 2 });
  });

  /*
   * A shift is where the owner's attention was, not a fact about a patient.
   * Removing one must never take anybody's record with it.
   */
  it('takes nothing with it when it goes', async () => {
    const shiftId = await startShift();
    await addPatientToShift(shiftId, patientId);

    await deleteShift(shiftId);

    expect(await shiftPatientsQuery(shiftId)).toHaveLength(0);
    // The membership row is what was removed; the patient is untouched.
    expect((await t.db.select().from(shiftPatients))[0]?.deletedAt).toBeInstanceOf(Date);
    expect(await deletedPatientsQuery()).toHaveLength(0);
  });

  it('drops a patient who was deleted from the list', async () => {
    const shiftId = await startShift();
    await addPatientToShift(shiftId, patientId);

    await deletePatient(patientId);

    expect(await shiftPatientsQuery(shiftId)).toHaveLength(0);
  });

  it('lets a patient be taken off without ending the shift', async () => {
    const shiftId = await startShift();
    const memberId = await addPatientToShift(shiftId, patientId);
    await removePatientFromShift(memberId);

    expect(await shiftPatientsQuery(shiftId)).toHaveLength(0);
    expect(await activeShiftQuery()).toHaveLength(1);
  });

  it('does not claim autosave succeeded after membership was removed', async () => {
    const shiftId = await startShift();
    const memberId = await addPatientToShift(shiftId, patientId);
    await updateShiftPatient(memberId, { handoffNote: 'stored' });
    await removePatientFromShift(memberId);
    await expect(updateShiftPatient(memberId, { handoffNote: 'not stored' })).rejects.toThrow();
    expect(t.db.select().from(shiftPatients).all()[0]?.handoffNote).toBe('stored');
  });

  it('preserves a mounted field on its removed membership, never a re-added row', async () => {
    const shiftId = await startShift();
    const id = await addPatientToShift(shiftId, patientId);
    const target = (await shiftPatientsQuery(shiftId))[0]!.member;
    await removePatientFromShift(id);
    const next = await addPatientToShift(shiftId, patientId);
    const text = '  Keep indentation\n\nSecond line\n';
    await saveShiftPatientText(target, { handoffNote: text });
    const history = await shiftHistoryPatientsQuery(shiftId);
    expect(history.find(({ member }) => member.id === id)?.member).toMatchObject({
      handoffNote: text,
      reviewedAt: null,
    });
    expect(history.find(({ member }) => member.id === id)?.member.deletedAt).toBeInstanceOf(Date);
    expect(history.find(({ member }) => member.id === next)?.member.handoffNote).toBeNull();
    const log = t.db
      .select()
      .from(auditLog)
      .all()
      .find((row) => row.action === 'shift.textRecovered');
    expect(log?.entityId).toBe(id);
    expect(log?.summary).toBeNull();
    expect(log?.detail).toBeNull();
  });

  it('rejects a retargeted membership without writing under another patient or shift', async () => {
    const shiftId = await startShift();
    const id = await addPatientToShift(shiftId, patientId);
    const target = (await shiftPatientsQuery(shiftId))[0]!.member;
    const other = await createPatient({ firstName: 'Other', lastName: 'Patient' });
    t.sqlite.run('UPDATE shift_patients SET patient_id = ? WHERE id = ?', [other, id]);
    await expect(saveShiftPatientText(target, { handoffNote: 'wrong patient' })).rejects.toThrow();
    t.sqlite.run('UPDATE shift_patients SET patient_id = ?, shift_id = ? WHERE id = ?', [
      patientId,
      await startShift(),
      id,
    ]);
    await expect(saveShiftPatientText(target, { shiftSummary: 'wrong shift' })).rejects.toThrow();
    expect(
      t.db
        .select()
        .from(shiftPatients)
        .all()
        .find((row) => row.id === id),
    ).toMatchObject({ handoffNote: null, shiftSummary: null });
  });
});

describe('latest note on a round', () => {
  it('uses clinical note date, not pin order, excluding drafts and deleted notes', async () => {
    const base = { patientId, type: 'progress' as const };
    const pinned = await createNote({
      ...base,
      body: 'older pinned',
      isPinned: true,
      noteDate: new Date('2026-01-01'),
    });
    const latest = await createNote({ ...base, body: 'latest', noteDate: new Date('2026-01-02') });
    await createNote({ ...base, body: 'unfinished', isDraft: true, noteDate: new Date('2026-01-04') });
    const deleted = await createNote({ ...base, body: 'removed', noteDate: new Date('2026-01-05') });
    await deleteNote(deleted);
    expect((await patientNotesQuery(patientId))[0]?.id).toBe(pinned);
    expect((await latestPatientNoteQuery(patientId)).map((row) => row.id)).toEqual([latest]);
    expect(await latestPatientNoteQuery('missing')).toEqual([]);
  });
});

describe('tasks', () => {
  it('exist without a patient', async () => {
    await createTask({ title: 'تماس با رادیولوژی', kind: 'call' });

    const rows = await tasksQuery({ patientId: null });
    expect(rows).toHaveLength(1);
    expect(rows[0]?.task.title).toBe('تماس با رادیولوژی');
    expect(rows[0]?.patient).toBeNull();
  });

  it('carry a patient when they have one', async () => {
    await createTask({ title: 'CT شکم', kind: 'imaging', patientId });

    const rows = await tasksQuery({ patientId });
    expect(rows[0]?.patient?.firstName).toBe('سارا');
    // And the global list does not include it.
    expect(await tasksQuery({ patientId: null })).toHaveLength(0);
  });

  it('are found by what they say', async () => {
    await createTask({ title: 'گرفتن جواب پاتولوژی', notes: 'از بخش نمونه‌برداری' });
    expect(await tasksQuery({ search: 'پاتولوژي' })).toHaveLength(1);
    expect(await tasksQuery({ search: 'نمونه' })).toHaveLength(1);
    expect(await tasksQuery({ search: 'رادیولوژی' })).toHaveLength(0);
  });

  it('clear the completion time when they are reopened', async () => {
    const id = await createTask({ title: 'تماس با آزمایشگاه' });
    await setTaskStatus(id, 'done', 'گرفته شد');
    let [row] = await tasksQuery({ status: 'done' });
    expect(row?.task.completedAt).toBeInstanceOf(Date);
    expect(row?.task.outcome).toBe('گرفته شد');

    await setTaskStatus(id, 'open');
    [row] = await tasksQuery({ status: 'open' });
    expect(row?.task.completedAt).toBeNull();
  });

  it('count an undated task as due now', async () => {
    await createTask({ title: 'همین حالا' });
    await createTask({ title: 'هفته‌ی بعد', dueAt: new Date(Date.now() + 7 * 86_400_000) });

    const due = await tasksQuery({ dueBy: new Date(), status: 'open' });
    expect(due.map((r) => r.task.title)).toEqual(['همین حالا']);
  });
});
