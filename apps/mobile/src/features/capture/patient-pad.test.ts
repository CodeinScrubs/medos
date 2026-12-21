import { beforeEach, expect, it, jest } from '@jest/globals';

import { createPatient, deletePatient } from '@/features/patients/queries';
import { useTestDatabase } from '@/test/db-client';
import { createTestDatabase } from '@/test/sqljs';

import {
  createCapture,
  fileCaptureAsNote,
  patientScratchQuery,
  ScratchConflict,
  writePatientScratch,
  deletedCapturesQuery,
  updateCapture,
} from './queries';

jest.mock('@/db/client', () => jest.requireActual('@/test/db-client'));
jest.mock('@/platform/notifications', () => jest.requireActual('@/test/mocks/notifications'));
let patientId: string;
const now = new Date();
beforeEach(async () => {
  useTestDatabase(await createTestDatabase());
  patientId = await createPatient({ firstName: 'Example', lastName: 'Patient', status: 'outpatient' });
});
it('keeps raw text and a single pad, separate from unrelated inbox entries and other patients', async () => {
  await createCapture({ patientId, text: 'unrelated' });
  expect(await patientScratchQuery(patientId)).toEqual([]);
  const first = await writePatientScratch(patientId, null, '  quick\n', now);
  expect(first?.text).toBe('  quick\n');
  const last = await writePatientScratch(patientId, first, 'line 1\nline 2', now);
  expect(last?.id).toBe(first?.id);
  expect(await patientScratchQuery('other')).toEqual([]);
  await expect(writePatientScratch(patientId, first, 'stale', now)).rejects.toThrow(ScratchConflict);
  await expect(fileCaptureAsNote(last!.id, { patientId, expectedScratch: first! })).rejects.toThrow();
  await fileCaptureAsNote(last!.id, { patientId, expectedScratch: last! });
  expect(await patientScratchQuery(patientId)).toEqual([]);
  await expect(writePatientScratch(patientId, last, 'stale', now)).rejects.toThrow(ScratchConflict);
  const newPad = await writePatientScratch(patientId, null, 'new', now);
  expect(newPad?.id).not.toBe(last?.id);
  expect(await writePatientScratch(patientId, newPad, '', now)).toBeNull();
  expect(await deletedCapturesQuery()).toEqual(
    expect.arrayContaining([expect.objectContaining({ id: newPad!.id, text: 'new' })]),
  );
});
it('never overwrites an external edit or writes to a deleted patient', async () => {
  const first = await writePatientScratch(patientId, null, 'one', now);
  await updateCapture(first!.id, { text: 'two' });
  await expect(writePatientScratch(patientId, first, 'three', now)).rejects.toThrow();
  const [row] = await patientScratchQuery(patientId);
  expect(row?.text).toBe('two');
  await deletePatient(patientId);
  await expect(writePatientScratch(patientId, row!, 'three', now)).rejects.toThrow();
});
