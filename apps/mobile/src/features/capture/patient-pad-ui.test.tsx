import { afterEach, beforeEach, expect, it, jest } from '@jest/globals';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { createPatient } from '@/features/patients/queries';
import { datasetGeneration } from '@/lib/dataset-write';
import { SaveGroup } from '@/lib/save-before-leave';
import { useTestDatabase } from '@/test/db-client';
import { createTestDatabase } from '@/test/sqljs';

import { PatientPad } from './patient-pad';
import { patientScratchQuery, writePatientScratch, inboxQuery } from './queries';

jest.mock('@/db/client', () => jest.requireActual('@/test/db-client'));
jest.mock('@/platform/notifications', () => jest.requireActual('@/test/mocks/notifications'));
jest.mock('@/db/use-live', () => ({ useLive: (query: { all: () => unknown[] }) => ({ data: query.all() }) }));
jest.mock('@/features/attachments/recording-recovery', () => ({ RecordingRecovery: 'RecordingRecovery' }));
jest.mock('@/features/attachments/voice-notes', () => ({
  useRecordingHandoff: (target: unknown) => ({ onRecorded: () => target }),
}));
jest.mock('@/components/voice-recorder', () => ({ VoiceRecorder: 'VoiceRecorder' }));
jest.mock('@/components/error-notice', () => ({ ErrorNotice: 'ErrorNotice' }));
jest.mock('@/components/ui', () => ({ Input: 'Input', Column: 'Column', Row: 'Row', Text: 'Text', Button: 'Button' }));
let mockScope: { group: SaveGroup; generation: number };
jest.mock('@/components/autosave-scope', () => ({ useAutosaveScope: () => mockScope }));
let patientId: string;
let tree: ReactTestRenderer;
async function mount() {
  await act(async () => {
    tree = create(<PatientPad patientId={patientId} />);
  });
}
beforeEach(async () => {
  useTestDatabase(await createTestDatabase());
  patientId = await createPatient({ firstName: 'Test', lastName: 'Pad' });
  mockScope = { group: new SaveGroup(), generation: datasetGeneration() };
  await mount();
});
afterEach(async () => {
  await act(async () => tree.unmount());
});
const input = () => tree.root.findByType('Input' as never);
it('flushes on tab switch and files once after recovery, with voice aimed at the same patient', async () => {
  expect(tree.root.findByType('VoiceRecorder' as never).props.onRecorded()).toEqual({
    patientId,
    entityType: 'patient',
    entityId: patientId,
  });
  await act(async () => {
    input().props.onChangeText('A\nB');
    expect(await mockScope.group.perform(() => {})).toBe('done');
  });
  await act(async () => tree.unmount());
  await mount();
  expect(input().props.value).toBe('A\nB');
  await act(async () => {
    const file = tree.root.findByType('Button' as never).props.onPress;
    file();
    file();
  });
  expect(input().props.value).toBe('');
  expect(await patientScratchQuery(patientId)).toHaveLength(0);
});
it('keeps two versions accessible after competing writers', async () => {
  await writePatientScratch(patientId, null, 'other', new Date());
  await act(async () => {
    input().props.onChangeText('mine');
    const leave = jest.fn<() => void>();
    await mockScope.group.perform(leave);
    expect(leave).not.toHaveBeenCalled();
  });
  expect(input().props.value).toBe('mine');
  await act(async () => tree.root.findByType('Button' as never).props.onPress());
  expect(input().props.value).toBe('other');
  expect((await inboxQuery()).map((row) => row.capture.text).sort()).toEqual(['mine', 'other']);
});
