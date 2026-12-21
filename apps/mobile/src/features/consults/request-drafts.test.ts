import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import { consultations, consultRequestDrafts } from '@/db/schema';
import { createDoctor, deleteDoctor } from '@/features/doctors/queries';
import { deleteEncounter, openEncounter } from '@/features/encounters/queries';
import { createPatient, deletePatient } from '@/features/patients/queries';
import { workspaceFormSeed, saveWorkspaceDraft, publishWorkspaceDraft } from '@/features/workspace-forms/queries';
import { datasetGeneration } from '@/lib/dataset-write';
import { useTestDatabase } from '@/test/db-client';
import { createTestDatabase, type TestDatabase } from '@/test/sqljs';

import { consultEditPort } from './edit-queries';
import {
  markConsultRequested,
  patientConsultsQuery,
  commitConsultAnswerDraft,
  saveConsultAnswerDraft,
  consultQuery,
  createConsult,
  openConsultsQuery,
} from './queries';
import { commitRequestDraft, RequestDraftConflict, requestDraftQuery, saveRequestDraft } from './request-drafts';

jest.mock('@/db/client', () => jest.requireActual('@/test/db-client'));
jest.mock('@/platform/notifications', () => jest.requireActual('@/test/mocks/notifications'));
let t: TestDatabase;
let patientId: string;
beforeEach(async () => {
  t = useTestDatabase(await createTestDatabase());
  patientId = await createPatient({ firstName: 'Test', lastName: 'Patient', status: 'outpatient' });
});
const fields = { specialty: '  Specialty ', reason: ' Exact\nquestion  ' };

describe('consult request draft recovery', () => {
  it('keeps both fields exact, isolated per patient, without creating outstanding consults', async () => {
    expect(await saveRequestDraft('empty', patientId, { specialty: '', reason: '' }, 0)).toBe(0);
    expect(await requestDraftQuery(patientId)).toHaveLength(0);
    await saveRequestDraft('first', patientId, fields, 0);
    const other = await createPatient({ firstName: 'Other', lastName: 'Patient', status: 'outpatient' });
    await saveRequestDraft('second', other, { specialty: 'Other service', reason: '' }, 0);
    expect((await requestDraftQuery(patientId))[0]).toMatchObject(fields);
    expect((await requestDraftQuery(other))[0]?.reason).toBe('');
    expect(await openConsultsQuery()).toHaveLength(0);
    await expect(commitRequestDraft('second', 1)).rejects.toThrow('سؤال');
  });

  it('publishes exactly once, retains source text, and does not claim the request was sent', async () => {
    await saveRequestDraft('draft', patientId, fields, 0);
    const [a, b] = await Promise.all([commitRequestDraft('draft', 1), commitRequestDraft('draft', 1)]);
    expect(a).toBe(b);
    expect(await openConsultsQuery()).toHaveLength(1);
    expect((await consultQuery(a))[0]).toMatchObject({
      specialty: 'Specialty',
      reason: 'Exact\nquestion',
      status: 'pending',
      requestedAt: null,
    });
    expect(t.db.select().from(consultRequestDrafts).get()).toMatchObject({ ...fields, consultId: a });
    expect(await requestDraftQuery(patientId)).toHaveLength(0);
    await expect(saveRequestDraft('draft', patientId, fields, 1)).rejects.toThrow();
    await saveRequestDraft('next', patientId, fields, 0);
  });

  it('rolls back the consult when retiring its draft fails, so retry creates only one', async () => {
    await saveRequestDraft('draft', patientId, fields, 0);
    t.sqlite.exec(
      "CREATE TRIGGER fail_retire BEFORE UPDATE ON consult_request_drafts WHEN NEW.consult_id IS NOT NULL BEGIN SELECT RAISE(ABORT, 'synthetic failure'); END;",
    );
    await expect(commitRequestDraft('draft', 1)).rejects.toThrow();
    expect(t.db.select().from(consultations).all()).toHaveLength(0);
    expect((await requestDraftQuery(patientId))[0]).toMatchObject({ ...fields, revision: 1, consultId: null });
    t.sqlite.exec('DROP TRIGGER fail_retire');
    await commitRequestDraft('draft', 1);
    expect(t.db.select().from(consultations).all()).toHaveLength(1);
  });

  it('rejects stale writes and conflicting first captures without replacing either field', async () => {
    const result = await Promise.allSettled([
      saveRequestDraft('a', patientId, fields, 0),
      saveRequestDraft('b', patientId, { specialty: '', reason: 'Other' }, 0),
    ]);
    expect(result.map((item) => item.status)).toEqual(['fulfilled', 'rejected']);
    await expect(saveRequestDraft('a', patientId, { specialty: 'Stale', reason: '' }, 0)).rejects.toBeInstanceOf(
      RequestDraftConflict,
    );
    await expect(commitRequestDraft('a', 0)).rejects.toBeInstanceOf(RequestDraftConflict);
    expect((await requestDraftQuery(patientId))[0]).toMatchObject(fields);
  });

  it('keeps the episode at capture, even if another episode opens before publication', async () => {
    const encounterId = await openEncounter({ patientId, kind: 'admission' });
    await saveRequestDraft('old', patientId, fields, 0);
    await deleteEncounter(encounterId);
    await openEncounter({ patientId, kind: 'admission' });
    const id = await commitRequestDraft('old', 1);
    expect((await consultQuery(id))[0]?.encounterId).toBe(encounterId);
    const other = await createPatient({ firstName: 'Other', lastName: 'Patient', status: 'outpatient' });
    await saveRequestDraft('unlinked', other, fields, 0);
    await openEncounter({ patientId: other, kind: 'admission' });
    const unlinked = await commitRequestDraft('unlinked', 1);
    expect((await consultQuery(unlinked))[0]?.encounterId).toBeNull();
    await expect(createConsult({ patientId: other, encounterId, reason: 'Wrong patient' })).rejects.toThrow();
  });

  it('retains recoverable text but rejects writes/publication after patient deletion', async () => {
    await saveRequestDraft('draft', patientId, fields, 0);
    await deletePatient(patientId);
    await expect(saveRequestDraft('draft', patientId, fields, 1)).rejects.toThrow();
    await expect(commitRequestDraft('draft', 1)).rejects.toThrow();
    await expect(createConsult({ patientId, reason: 'Deleted' })).rejects.toThrow();
    expect((await requestDraftQuery(patientId))[0]).toMatchObject(fields);
    expect(t.db.select().from(consultations).all()).toHaveLength(0);
  });
});

it('keeps two same-service questions distinct and preserves a revised answer and doctor through recovery', async () => {
  const doctorId = await createDoctor({ firstName: 'Sample', lastName: 'Consultant' });
  const generation = datasetGeneration();
  const now = new Date();
  await saveRequestDraft('draft', patientId, { ...fields, doctorId }, 0);
  expect((await requestDraftQuery(patientId))[0]?.doctorId).toBe(doctorId);
  const id = await commitRequestDraft('draft', 1);
  const other = await createConsult({ patientId, ...fields });
  await markConsultRequested(id, now);
  await saveConsultAnswerDraft(id, { response: 'first', instruction: 'review' }, 0);
  await commitConsultAnswerDraft(id, 1, now);
  const port = consultEditPort(patientId);
  const seed = workspaceFormSeed(port, (await port.query(id))[0]!, id, now);
  expect(seed.document.fields.doctorId).toBe(doctorId);
  const next = { ...seed.document, fields: { ...seed.document.fields, reason: 'changed', response: 'revised' } };
  await saveWorkspaceDraft(port, 'edit', next, 0, generation);
  const recovered = workspaceFormSeed(port, (await port.query(id))[0]!, id, now);
  expect(recovered.document.fields).toEqual(next.fields);
  expect(await publishWorkspaceDraft(port, 'edit', id, 1, now, generation)).toBe(id);
  const all = await patientConsultsQuery(patientId);
  expect(all).toHaveLength(2);
  expect(all.find((x) => x.consult.id === id)?.consult).toMatchObject({
    response: 'revised',
    requestedAt: now,
    respondedAt: now,
    status: 'answered',
    searchText: expect.stringContaining('revised'),
  });
  expect(all.find((x) => x.consult.id === other)?.consult).toMatchObject({
    doctorId: null,
    status: 'pending',
    reason: 'Exact\nquestion',
  });
});
it('rejects a deleted consultant and refuses stale edits after a concurrent answer draft', async () => {
  const doctorId = await createDoctor({ firstName: 'Test', lastName: 'Consultant' });
  await saveRequestDraft('draft', patientId, { ...fields, doctorId }, 0);
  await deleteDoctor(doctorId);
  await expect(commitRequestDraft('draft', 1)).rejects.toThrow();
  await saveRequestDraft('draft', patientId, fields, 1);
  const id = await commitRequestDraft('draft', 2);
  const port = consultEditPort(patientId);
  const now = new Date();
  const generation = datasetGeneration();
  const seed = workspaceFormSeed(port, (await port.query(id))[0]!, id, now);
  await saveWorkspaceDraft(port, 'edit', seed.document, 0, generation);
  await saveConsultAnswerDraft(id, { response: 'pending', instruction: '' }, 0);
  await expect(publishWorkspaceDraft(port, 'edit', id, 1, now, generation)).rejects.toThrow();
  expect((await consultQuery(id))[0]?.draftResponse).toBe('pending');
  expect((await consultEditPort('other').query(id))[0]?.record).toBeNull();
});
