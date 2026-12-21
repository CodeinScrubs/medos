import { useEffect, useRef, useState } from 'react';
import { AppState, View } from 'react-native';

import { useAutosaveScope } from '@/components/autosave-scope';
import { useDatasetIntent } from '@/components/dataset-intent';
import { ErrorNotice } from '@/components/error-notice';
import { alertError } from '@/components/feedback';
import { Button, Column, Input, Row, Text } from '@/components/ui';
import { VoiceRecorder } from '@/components/voice-recorder';
import type { Capture } from '@/db/schema';
import { useLive } from '@/db/use-live';
import { RecordingRecovery } from '@/features/attachments/recording-recovery';
import { useRecordingHandoff } from '@/features/attachments/voice-notes';
import { Autosave, type AutosaveState } from '@/lib/autosave';
import { withDatasetWrite } from '@/lib/dataset-write';
import { useTheme } from '@/theme';

import { createCapture, fileCaptureAsNote, patientScratchQuery, ScratchConflict, writePatientScratch } from './queries';

export function PatientPad({ patientId }: { patientId: string }) {
  const target = { entityType: 'patient' as const, entityId: patientId, patientId };
  const handoff = useRecordingHandoff(target);
  const { data, error, retry } = useLive(patientScratchQuery(patientId), [patientId]);
  const [seed, setSeed] = useState<{ initial: Capture | null; key: number } | null>(null);
  const { spacing } = useTheme();
  if (!seed && data && !error) setSeed({ initial: data[0] ?? null, key: 0 });
  return (
    <Column gap="xs" style={{ marginVertical: spacing.sm }}>
      <ErrorNotice error={error} what="یادداشت سریع" onRetry={retry} />
      {seed ? (
        <PadEditor
          key={seed.key}
          initial={seed.initial}
          patientId={patientId}
          onReset={(initial) => setSeed({ initial, key: seed.key + 1 })}
        />
      ) : null}
      <RecordingRecovery target={target} excludeId={handoff.ownedId} />
      <VoiceRecorder label="وویس بیمار" onRecorded={handoff.onRecorded} onDiscarded={handoff.onDiscarded} />
    </Column>
  );
}

function PadEditor({
  patientId,
  initial,
  onReset,
}: {
  patientId: string;
  initial: Capture | null;
  onReset: (initial: Capture | null) => void;
}) {
  const scope = useAutosaveScope()!;
  const { generation, stale } = useDatasetIntent();
  const [text, setText] = useState(initial?.text ?? '');
  const [state, setState] = useState<AutosaveState>({ status: 'idle' });
  const [busy, setBusy] = useState(false);
  const acting = useRef(false);
  const [store] = useState(() => {
    let expected = initial;
    const saver = new Autosave<string>({
      generation,
      delayMs: 250,
      maxWaitMs: 1000,
      onState: setState,
      write: async (value) => {
        expected = await writePatientScratch(patientId, expected, value, new Date());
      },
      shouldRetry: (e) => !(e instanceof ScratchConflict),
    });
    return { saver, row: () => expected };
  });
  const { saver } = store;
  useEffect(() => scope.group.register(saver), [scope, saver]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') void saver.flush();
    });
    return () => {
      sub.remove();
      void saver.flush();
    };
  }, [saver]);
  const conflict = state.status === 'failed' && state.error instanceof ScratchConflict;
  async function finish() {
    if (acting.current || stale) return;
    acting.current = true;
    setBusy(true);
    try {
      await withDatasetWrite(generation, async () => {
        if (conflict) {
          const current = (await patientScratchQuery(patientId))[0] ?? null;
          if (text.trim()) await createCapture({ text, patientId });
          saver.cancel();
          onReset(current);
          return;
        }
        if (!(await saver.flush()) || saver.unsaved || state.status === 'failed') return;
        const row = store.row();
        if (!row || !row.text?.trim()) return;
        await fileCaptureAsNote(row.id, { patientId, expectedScratch: row });
        saver.cancel();
        onReset(null);
      });
    } catch (e) {
      alertError('یادداشت ثبت نشد', e);
    } finally {
      acting.current = false;
      setBusy(false);
    }
  }
  return (
    <Column gap="xxs">
      <Input
        multiline
        compactMultiline
        placeholder="یادداشت سریع این بیمار…"
        value={text}
        editable={!busy && !stale}
        onChangeText={(v) => {
          if (!acting.current) {
            setText(v);
            saver.change(v);
          }
        }}
      />
      {text.trim() || state.status === 'failed' ? (
        <Row align="center" gap="sm">
          <View style={{ flex: 1 }}>
            <Text variant="tiny" color={state.status === 'failed' ? 'danger' : 'textMuted'}>
              {conflict
                ? 'متن ذخیره‌شده تغییر کرده است'
                : state.status === 'failed'
                  ? 'ذخیره نشد'
                  : state.status === 'writing' || state.status === 'pending'
                    ? 'در حال ذخیره…'
                    : 'ذخیره شده'}
            </Text>
          </View>
          <Button
            size="sm"
            variant="ghost"
            disabled={busy || stale}
            label={
              conflict
                ? text.trim()
                  ? 'نگه‌داشتن جدا در صندوق'
                  : 'بارگذاری دوباره'
                : state.status === 'failed'
                  ? 'تلاش دوباره'
                  : 'انتقال به نوت'
            }
            onPress={() => void finish()}
          />
        </Row>
      ) : null}
    </Column>
  );
}
