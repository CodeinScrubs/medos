import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, type ReactNode } from 'react';

import { AutosaveScope } from '@/components/autosave-scope';
import { notify } from '@/components/feedback';
import { Button, ChipSelect, Column, Input, Screen } from '@/components/ui';
import type { Consultation } from '@/db/schema';
import { WorkspaceFormGate } from '@/features/workspace-forms/form-gate';
import { WorkspaceFormDiscard, WorkspaceFormStatus } from '@/features/workspace-forms/form-status';
import type { FormSeed } from '@/features/workspace-forms/types';
import { useWorkspaceForm } from '@/features/workspace-forms/use-form';
import { useTheme } from '@/theme';

import { ConsultDoctorField } from './consult-doctor-field';
import { consultEditPort, type ConsultEditFields } from './edit-queries';

export function ConsultEditScreen() {
  const { patientId, consultId } = useLocalSearchParams<{ patientId: string; consultId: string }>();
  const port = useMemo(() => consultEditPort(patientId), [patientId]);
  return (
    <AutosaveScope key={JSON.stringify([patientId, consultId])}>
      <WorkspaceFormGate port={port} recordId={consultId} draftId={null}>
        {(seed, notice, unavailable) => <Editor port={port} seed={seed} notice={notice} unavailable={unavailable} />}
      </WorkspaceFormGate>
    </AutosaveScope>
  );
}

function Editor({
  seed,
  notice,
  unavailable,
  port,
}: {
  seed: FormSeed<Consultation, ConsultEditFields>;
  notice: ReactNode;
  unavailable: boolean;
  port: ReturnType<typeof consultEditPort>;
}) {
  const router = useRouter();
  const { spacing } = useTheme();
  const editing = useWorkspaceForm(port, seed, unavailable, () => router.back());
  const { locked, change, completed, stale, busy } = editing;
  const f = editing.document.fields;
  const answered = seed.record?.status === 'answered';
  function save() {
    if (stale || completed) {
      editing.close();
      return;
    }
    void editing.save((fields) => {
      if (!fields.reason.trim()) {
        notify('سؤال کانسالت را بنویسید');
        return false;
      }
      if (answered && !fields.response.trim()) {
        notify('پاسخ کانسالت را بنویسید');
        return false;
      }
      return true;
    });
  }
  return (
    <Screen scroll>
      <Column collapsable={false} gap="md" style={{ paddingTop: spacing.md }} pointerEvents={busy ? 'none' : 'auto'}>
        {notice}
        <WorkspaceFormStatus port={port} editing={editing} />
        <Input
          label="سرویس"
          editable={!locked}
          value={f.specialty}
          onChangeText={(specialty) => change({ specialty })}
        />
        <Input
          label="سؤال کانسالت"
          required
          multiline
          editable={!locked}
          value={f.reason}
          onChangeText={(reason) => change({ reason })}
        />
        <ConsultDoctorField id={f.doctorId} disabled={locked} change={(doctorId) => change({ doctorId })} />
        <ChipSelect
          label="فوریت"
          disabled={locked}
          options={
            [
              { value: 'routine', label: 'روتین' },
              { value: 'urgent', label: 'فوری' },
              { value: 'emergency', label: 'اورژانسی' },
            ] as const
          }
          value={f.urgency}
          onChange={(urgency) => urgency && change({ urgency })}
        />
        {answered ? (
          <>
            <Input
              required
              label="پاسخ"
              multiline
              editable={!locked}
              value={f.response}
              onChangeText={(response) => change({ response })}
            />
            <Input
              label="دستور پیگیری"
              multiline
              editable={!locked}
              value={f.followUpInstruction}
              onChangeText={(followUpInstruction) => change({ followUpInstruction })}
            />
          </>
        ) : null}
        <Button
          label={completed || stale ? 'بستن' : 'ذخیره'}
          icon="checkmark"
          onPress={save}
          disabled={busy || (locked && !completed && !stale)}
          loading={busy}
          full
        />
        <WorkspaceFormDiscard editing={editing} />
      </Column>
    </Screen>
  );
}
