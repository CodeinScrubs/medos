import { useLocalSearchParams } from 'expo-router';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { ErrorNotice } from '@/components/error-notice';
import { alertError } from '@/components/feedback';
import { QuickDateField } from '@/components/quick-date-field';
import { Button, Card, ChipSelect, Column, Input, Row, Screen, Text } from '@/components/ui';
import { useDateValidation } from '@/components/use-date-validation';
import { useNow } from '@/components/use-now';
import type { Encounter } from '@/db/schema';
import { useLive } from '@/db/use-live';
import { resultStageLabel } from '@/features/followups/labels';
import { formBasis } from '@/lib/form-document';
import { formatJalaliDateTime } from '@/lib/jalali';
import { joinLabels, toPersianDigits } from '@/lib/persian';
import { useTheme } from '@/theme';

import { encounterFormDisplayDate, type DischargeFormFields, type DischargeWorkDecision } from './form-draft';
import { EncounterFormDraftGate } from './form-draft-gate';
import { EncounterFormDraftNotice } from './form-draft-notice';
import { DISCHARGE_TYPE_LABELS } from './labels';
import { dischargeDecision, dischargeWorkQuery, type DischargeWork } from './queries';
import { useEncounterFormDraft, type EncounterFormSeed } from './use-form-draft';

type DischargeType = NonNullable<Encounter['dischargeType']>;

const TYPE_OPTIONS = (Object.keys(DISCHARGE_TYPE_LABELS) as DischargeType[]).map((k) => ({
  value: k,
  label: DISCHARGE_TYPE_LABELS[k],
}));

const NEXT_STATUS_OPTIONS: { value: DischargeFormFields['nextStatus']; label: string }[] = [
  { value: 'discharged', label: 'ترخیص‌شده' },
  { value: 'followup', label: 'ادامه‌ی پیگیری' },
  { value: 'outpatient', label: 'سرپایی' },
];

const WORK_GROUPS: { kind: DischargeWork['kind']; title: string }[] = [
  { kind: 'task', title: 'کارهای باز' },
  { kind: 'followup', title: 'پیگیری‌های در انتظار' },
  { kind: 'consult', title: 'کانسالت‌های بی‌پاسخ' },
  { kind: 'order', title: 'دستورهای کاردکس که با بستری پایان می‌یابند' },
];

/** Close an admission. Route params: `id` (patient), `encounterId`. */
export function DischargeScreen() {
  const { id: patientId, encounterId } = useLocalSearchParams<{ id: string; encounterId: string }>();
  return (
    <EncounterFormDraftGate
      key={patientId + ':' + encounterId}
      mode="discharge"
      patientId={patientId}
      encounterId={encounterId}
    >
      {(seed, notice, reset, generation) => (
        <DischargeForm seed={seed} readNotice={notice} onReset={reset} generation={generation} />
      )}
    </EncounterFormDraftGate>
  );
}
function DischargeForm({
  seed,
  generation,
  readNotice,
  onReset,
}: {
  seed: EncounterFormSeed;
  generation: number;
  readNotice: ReactNode;
  onReset: (seed: EncounterFormSeed) => void;
}) {
  const { spacing } = useTheme();
  const now = useNow();
  const editing = useEncounterFormDraft(seed, onReset, generation);
  const { dischargeType, nextStatus, outcomeNotes, workDecisions } = editing.form as DischargeFormFields;
  const change = editing.changeDischarge;
  const saving = editing.busy;
  const locked = saving || !!editing.finishedMessage;
  const patientId = seed.row.patient.id;
  const encounterId = seed.encounterId!;
  const dateValidation = useDateValidation();
  const { data, error, loading, retry } = useLive(dischargeWorkQuery(patientId, encounterId), [patientId, encounterId]);
  const work = error ? undefined : data;
  const choices = new Map(workDecisions.map((decision) => [decision.basis, decision.action]));
  const missingDecisions = work?.filter((item) => !choices.has(formBasis(item))).length ?? 0;
  const shownWork = useRef<DischargeWork[] | undefined>(undefined);
  const workDecisionsRef = useRef(workDecisions);
  useLayoutEffect(() => {
    shownWork.current = work;
    workDecisionsRef.current = workDecisions;
    return () => {
      shownWork.current = undefined;
    };
  }, [work, workDecisions]);
  return (
    <Screen scroll>
      <Column gap="md" style={{ paddingTop: spacing.md }}>
        {readNotice}
        <Text variant="bodyStrong">
          {seed.row.patient.firstName} {seed.row.patient.lastName}
        </Text>
        <EncounterFormDraftNotice editing={editing} seed={seed} />
        <ErrorNotice error={error} what="کارهای باز و اثر ترخیص" onRetry={retry} />
        <ChipSelect
          label="نوع ترخیص"
          options={TYPE_OPTIONS}
          value={dischargeType}
          disabled={locked}
          onChange={(v) => v && change({ dischargeType: v })}
          layout="wrap"
        />

        {dischargeType !== 'death' && (
          <ChipSelect
            label="وضعیت بیمار بعد از ترخیص"
            options={NEXT_STATUS_OPTIONS}
            value={nextStatus}
            disabled={locked}
            onChange={(v) => v && change({ nextStatus: v })}
            hint="«ادامهٔ پیگیری» بیمار را در فهرست جاری نگه می‌دارد."
          />
        )}

        <QuickDateField
          onValidityChange={dateValidation.setValid}
          label="تاریخ ترخیص"
          value={encounterFormDisplayDate(editing.document, new Date(now))}
          rawInput={editing.document.fields.date}
          onRawInputChange={editing.changeDate}
          disabled={locked}
          direction="past"
          withTime
        />

        <Input
          label="خلاصه‌ی نتیجه"
          value={outcomeNotes}
          onChangeText={(outcomeNotes) => change({ outcomeNotes })}
          editable={!locked}
          placeholder="تشخیص نهایی، داروهای ترخیص، توصیه‌ها"
          multiline
        />

        {loading ? <Text variant="caption">در حال بررسی کارهای باز…</Text> : null}
        {work?.length ? (
          <Card tone="alt">
            <Column gap="xs">
              {WORK_GROUPS.map(({ kind, title }) => {
                const items = work.filter((item) => item.kind === kind);
                return items.length ? (
                  <Column key={kind} gap="xxs">
                    <Text variant="captionStrong">{title}</Text>
                    {kind === 'order' ? (
                      <Text variant="tiny" color="textMuted">
                        پایان دستور بستری به معنی تجویز دارو برای منزل نیست.
                      </Text>
                    ) : null}
                    {items.map((item) => {
                      const decision = choices.get(formBasis(item));
                      const options =
                        item.kind === 'order'
                          ? [{ value: 'end' as const, label: 'پایان با ترخیص' }]
                          : [
                              {
                                value: 'keep' as const,
                                label: item.encounterId ? 'در سابقهٔ بستری بماند' : 'در فهرست بیمار بماند',
                              },
                              ...(item.encounterId
                                ? [{ value: 'handoff' as const, label: 'جدا از بستری؛ باز بماند' }]
                                : []),
                              { value: 'cancel' as const, label: 'لغو' },
                              ...(item.kind === 'task' && item.dueAt
                                ? [{ value: 'convert' as const, label: 'تبدیل به پیگیری' }]
                                : []),
                            ];
                      return (
                        <Column key={item.id} gap="xs">
                          <Consequence>
                            {joinLabels([
                              item.title,
                              item.kind === 'followup' && item.detail ? resultStageLabel(item.detail) : item.detail,
                              item.kind === 'order' && item.status === 'held' ? 'متوقف موقت' : null,
                              item.kind === 'consult'
                                ? item.status === 'requested'
                                  ? 'درخواست‌شده'
                                  : 'در انتظار درخواست'
                                : null,
                              item.startAt ? `شروع: ${formatJalaliDateTime(item.startAt)}` : null,
                              item.dueAt ? formatJalaliDateTime(item.dueAt) : null,
                            ])}
                          </Consequence>
                          <ChipSelect
                            label={`تصمیم برای ${item.title}`}
                            options={options}
                            value={decision ?? null}
                            onChange={(action) => {
                              if (shownWork.current !== work) return;
                              const next: DischargeWorkDecision[] = workDecisionsRef.current.filter(
                                (entry) => !(entry.kind === item.kind && entry.id === item.id),
                              );
                              if (action) next.push(dischargeDecision(item, action));
                              workDecisionsRef.current = next;
                              change({ workDecisions: next });
                            }}
                            allowDeselect
                            disabled={locked}
                            layout="wrap"
                            hint={
                              item.kind === 'task' && item.dueAt
                                ? 'کار لغو می‌شود و پیگیری با همان موعد و اولویت، کانال «سایر» و یادآور پیگیری ثبت می‌شود.'
                                : undefined
                            }
                          />
                        </Column>
                      );
                    })}
                  </Column>
                ) : null;
              })}
            </Column>
          </Card>
        ) : null}
        {missingDecisions > 0 ? (
          <Text variant="caption" color="warning">
            برای {toPersianDigits(missingDecisions)} مورد باز، تصمیم مشخص کنید تا ترخیص ثبت شود.
          </Text>
        ) : null}

        <Button
          label="ثبت ترخیص"
          icon="exit-outline"
          onPress={() => {
            if (!loading && work && missingDecisions === 0 && shownWork.current === work && dateValidation.check())
              void editing
                .save(work)
                .then(retry)
                .catch((cause) => alertError('بررسی ترخیص انجام نشد', cause));
          }}
          loading={saving}
          disabled={locked || loading || work === undefined || missingDecisions > 0}
          full
          style={{ marginTop: spacing.sm }}
        />
        {editing.hasDraft && !editing.finishedMessage ? (
          <Button label="حذف پیش‌نویس" variant="ghost" full disabled={saving} onPress={editing.discard} />
        ) : null}
        <Button label="بستن" variant="ghost" onPress={editing.close} disabled={saving} full haptic={false} />
      </Column>
    </Screen>
  );
}

/**
 * One line of the list, with its marker drawn rather than typed: a "•" next to
 * a Persian digit reads as a zero, and "• ۱ دستور" looked like ten orders.
 */
function Consequence({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <Row gap="sm" align="center">
      <View style={[styles.marker, { backgroundColor: colors.textMuted }]} />
      <Text variant="caption" style={styles.grow}>
        {children}
      </Text>
    </Row>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  marker: { width: 6, height: 6, borderRadius: 3 },
});
