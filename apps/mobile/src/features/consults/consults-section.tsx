import { useRouter } from 'expo-router';
import { useNavigation } from 'expo-router/react-navigation';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet } from 'react-native';

import { useAutosaveScope } from '@/components/autosave-scope';
import { useDatasetIntent } from '@/components/dataset-intent';
import { ErrorNotice } from '@/components/error-notice';
import { alertError } from '@/components/feedback';
import { Badge, Button, Card, ChipSelect, Column, Row, SectionHeader, Text } from '@/components/ui';
import type { Consultation } from '@/db/schema';
import { useLive } from '@/db/use-live';
import { doctorDisplayName } from '@/features/doctors/logic';
import { CallRow } from '@/features/patients/patient-header';
import { withDatasetWrite } from '@/lib/dataset-write';
import { formatJalaliDateTime } from '@/lib/jalali';
import { normalizePersian, toPersianDigits } from '@/lib/persian';
import { useTheme } from '@/theme';

import { cancelConsult, markConsultRequested, patientConsultsQuery } from './queries';
import { ConsultRequestEditor } from './request-editor';

const STATUS: Record<Consultation['status'], { label: string; tone: 'warning' | 'info' | 'success' | 'neutral' }> = {
  pending: { label: 'نوشته شده، هنوز درخواست نشده', tone: 'warning' },
  requested: { label: 'منتظر پاسخ', tone: 'info' },
  answered: { label: 'پاسخ داده شد', tone: 'success' },
  cancelled: { label: 'لغو شد', tone: 'neutral' },
};

const URGENCY: Record<Consultation['urgency'], { label: string; tone: 'danger' | 'warning' | 'neutral' }> = {
  emergency: { label: 'اورژانسی', tone: 'danger' },
  urgent: { label: 'فوری', tone: 'warning' },
  routine: { label: 'روتین', tone: 'neutral' },
};

/**
 * Consults for one patient: what was asked, and what is still owed.
 *
 * Each state change is a button someone presses, never something the app
 * decides — writing a consult down, actually asking for it, and getting an
 * answer are three separate events, and only the person who did them knows
 * which have happened.
 */
export function ConsultsSection({ patientId }: { patientId: string }) {
  const router = useRouter();
  const scope = useAutosaveScope()!;
  const navigation = useNavigation();
  const { generation, stale } = useDatasetIntent();
  const { spacing } = useTheme();
  const { data, error, retry } = useLive(patientConsultsQuery(patientId), [patientId]);
  const rows = data ?? [];
  const [filter, setFilter] = useState<string | null>(null);
  const groups = new Map<string, { label: string; count: number }>();
  for (const { consult } of rows) {
    const key = normalizePersian(consult.specialty);
    const group = groups.get(key) ?? { label: consult.specialty || 'نامشخص', count: 0 };
    group.count++;
    groups.set(key, group);
  }
  const selected = filter !== null && groups.size > 1 && groups.has(filter) ? filter : null;
  const [composing, setComposing] = useState(false);

  // One tap from "ثبت پاسخ", and there is no way back from it: ask first.
  function confirmCancel(consultId: string) {
    Alert.alert('لغو این کانسالت؟', 'کانسالت لغوشده دیگر در فهرست کارهای باز نمی‌آید.', [
      { text: 'نه', style: 'cancel' },
      {
        text: 'لغو کانسالت',
        style: 'destructive',
        onPress: () =>
          void withDatasetWrite(generation, () => cancelConsult(consultId)).catch((e) =>
            alertError('تغییر ثبت نشد', e),
          ),
      },
    ]);
  }

  function openAnswer(consultId: string) {
    void scope.perform(() => {
      if (navigation.isFocused() && !stale && !error)
        router.push({ pathname: '/consult-answer', params: { consultId } });
    });
  }

  return (
    <>
      <ErrorNotice error={error} what="کانسالت‌ها" onRetry={retry} />
      <SectionHeader
        title="کانسالت‌ها"
        count={data !== undefined && !error ? rows.length : undefined}
        action={
          composing ? null : (
            <Pressable
              hitSlop={8}
              onPress={() => {
                setFilter(null);
                setComposing(true);
              }}
            >
              <Text variant="captionStrong" color="primary">
                + کانسالت
              </Text>
            </Pressable>
          )
        }
      />
      <Column gap="sm">
        <ConsultRequestEditor patientId={patientId} open={composing} onDone={() => setComposing(false)} />
        {groups.size > 1 ? (
          <ChipSelect
            value={selected === null ? 'all' : 'service:' + selected}
            onChange={(v) => setFilter(v && v !== 'all' ? v.slice('service:'.length) : null)}
            options={[
              { value: 'all', label: 'همه' },
              ...Array.from(groups, ([value, g]) => ({
                value: 'service:' + value,
                label: g.label + ' (' + toPersianDigits(g.count) + ')',
              })),
            ]}
          />
        ) : null}
        {rows
          .filter(({ consult }) => selected === null || normalizePersian(consult.specialty) === selected)
          .map(({ consult, doctor }) => (
            <Card key={consult.id}>
              <Column gap="sm">
                <Row justify="space-between" align="flex-start">
                  <Column gap="xxs" style={styles.grow}>
                    <Text variant="bodyStrong">
                      {consult.specialty ?? 'کانسالت'}
                      {(groups.get(normalizePersian(consult.specialty))?.count ?? 0) > 1
                        ? ' · ' + toPersianDigits(groups.get(normalizePersian(consult.specialty))!.count) + ' مورد'
                        : ''}
                    </Text>
                    <Text variant="caption" color="textMuted">
                      {consult.reason}
                    </Text>
                  </Column>
                  <Row gap="xs" align="center">
                    {consult.urgency !== 'routine' ? (
                      <Badge label={URGENCY[consult.urgency].label} tone={URGENCY[consult.urgency].tone} />
                    ) : null}
                    <Badge label={STATUS[consult.status].label} tone={STATUS[consult.status].tone} />
                  </Row>
                </Row>

                <Text variant="tiny" color="textFaint">
                  {consult.requestedAt ? 'درخواست ' : 'ثبت '}
                  {formatJalaliDateTime(consult.requestedAt ?? consult.createdAt)}
                </Text>
                {doctor ? (
                  doctor.phone || doctor.phoneAlt || doctor.officePhone ? (
                    <CallRow
                      phone={(doctor.phone || doctor.phoneAlt || doctor.officePhone)!}
                      label={doctorDisplayName(doctor)}
                    />
                  ) : (
                    <Pressable
                      disabled={stale || !!error}
                      onPress={() =>
                        void scope.perform(() => {
                          if (navigation.isFocused())
                            router.push({ pathname: '/doctor/[id]', params: { id: doctor.id } });
                        })
                      }
                    >
                      <Text variant="captionStrong" color="primary">
                        {doctorDisplayName(doctor)} · افزودن شماره
                      </Text>
                    </Pressable>
                  )
                ) : null}
                {consult.response ? (
                  <Column gap="xxs" style={{ marginTop: spacing.xxs }}>
                    <Text variant="captionStrong">پاسخ</Text>
                    <Text variant="caption" color="textMuted">
                      {consult.response}
                    </Text>
                    {consult.followUpInstruction ? (
                      <>
                        <Text variant="captionStrong">دستور پیگیری</Text>
                        <Text variant="caption" color="textMuted">
                          {consult.followUpInstruction}
                        </Text>
                      </>
                    ) : null}
                    {consult.respondedAt ? (
                      <Text variant="tiny" color="textFaint">
                        {formatJalaliDateTime(consult.respondedAt)}
                      </Text>
                    ) : null}
                  </Column>
                ) : null}

                <Row gap="sm" wrap>
                  <Button
                    label="ویرایش"
                    variant="ghost"
                    size="sm"
                    disabled={stale || !!error}
                    onPress={() =>
                      void scope.perform(() => {
                        if (navigation.isFocused() && !stale && !error)
                          router.push({ pathname: '/consult-edit', params: { patientId, consultId: consult.id } });
                      })
                    }
                  />
                  {consult.status === 'pending' ? (
                    <Button
                      label="درخواست شد"
                      icon="send-outline"
                      variant="secondary"
                      size="sm"
                      onPress={() =>
                        void withDatasetWrite(generation, () => markConsultRequested(consult.id)).catch((e) =>
                          alertError('تغییر ثبت نشد', e),
                        )
                      }
                    />
                  ) : null}
                  {consult.status === 'pending' || consult.status === 'requested' ? (
                    <>
                      <Button
                        label={consult.draftResponse || consult.draftInstruction ? 'ادامهٔ پیش‌نویس پاسخ' : 'ثبت پاسخ'}
                        icon="chatbox-outline"
                        variant="secondary"
                        size="sm"
                        onPress={() => openAnswer(consult.id)}
                      />
                      <Button
                        label="لغو"
                        variant="ghost"
                        size="sm"
                        haptic={false}
                        onPress={() => confirmCancel(consult.id)}
                      />
                    </>
                  ) : null}
                  {consult.status === 'cancelled' && (consult.draftResponse || consult.draftInstruction) ? (
                    <Button
                      label="پیش‌نویس ثبت‌نشده"
                      variant="ghost"
                      size="sm"
                      onPress={() => openAnswer(consult.id)}
                    />
                  ) : null}
                </Row>
              </Column>
            </Card>
          ))}
      </Column>
    </>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
});
