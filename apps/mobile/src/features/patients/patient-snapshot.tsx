import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { ErrorNotice } from '@/components/error-notice';
import { Card, Column, Divider, Row, SectionHeader, Text } from '@/components/ui';
import { useNow } from '@/components/use-now';
import type { Note } from '@/db/schema';
import { useLive } from '@/db/use-live';
import { ORDER_STATUS_LABELS } from '@/features/kardex/labels';
import { isRunning } from '@/features/kardex/logic';
import { patientCurrentOrdersQuery } from '@/features/kardex/queries';
import { FLAG_LABEL, flagTone, type LabFlag } from '@/features/labs/flags';
import { labsToReview } from '@/features/labs/logic';
import { patientLabOwnershipIssuesQuery } from '@/features/labs/ownership-queries';
import { patientLabValuesQuery } from '@/features/labs/queries';
import { NOTE_TYPE_LABELS } from '@/features/notes/labels';
import { notePreview, SOAP_NOTE_TYPES } from '@/features/notes/logic';
import { latestPatientNoteQuery } from '@/features/notes/queries';
import { vitalChips } from '@/features/vitals/logic';
import { patientVitalsQuery } from '@/features/vitals/queries';
import { formatRelativeTime } from '@/lib/jalali';
import { joinLabels, toPersianDigits } from '@/lib/persian';
import { useTheme } from '@/theme';

type RecordTab = 'vitals' | 'labs' | 'kardex';

/** How many lab results and orders one glance can take in; the rest are counted. */
const SHOWN = 6;

/**
 * The patient at a glance: the last vitals, the lab results that need a look,
 * what they are on, and the last thing written — each with how old it is, and
 * each one tap from its full tab.
 *
 * Everything here is read back as it was recorded. It picks and orders, it
 * does not judge: a lab result shows as abnormal only by the flag stored with
 * it, and a missing reading is left out rather than shown as normal.
 */
export function PatientSnapshot({ patientId, readOnly = false }: { patientId: string; readOnly?: boolean }) {
  const router = useRouter();
  const now = new Date(useNow());

  const vitals = useLive(patientVitalsQuery(patientId, 1), [patientId]);
  const labs = useLive(patientLabValuesQuery(patientId), [patientId]);
  const labIssues = useLive(patientLabOwnershipIssuesQuery(patientId), [patientId]);
  const orders = useLive(patientCurrentOrdersQuery(patientId), [patientId]);
  const notes = useLive(latestPatientNoteQuery(patientId), [patientId]);

  const open = (tab: RecordTab) => router.setParams({ tab });

  const lastVital = vitals.error ? undefined : vitals.data?.[0];
  const chips = lastVital ? vitalChips(lastVital) : [];
  const review = labsToReview(labs.data ?? []);
  const latestLabAge = review.latestAt ? formatRelativeTime(review.latestAt, now) : undefined;
  const blockedLabs = labIssues.data?.[0]?.count ?? 0;
  const running = (orders.data ?? []).filter(isRunning);
  const lastNote = notes.error ? undefined : notes.data?.[0];

  const rows: ReactNode[] = [];

  if (lastVital && chips.length > 0) {
    rows.push(
      <SnapshotRow
        key="vitals"
        icon="pulse-outline"
        title="علائم"
        when={formatRelativeTime(lastVital.measuredAt, now)}
        onPress={readOnly ? undefined : () => open('vitals')}
      >
        <Row gap="sm" wrap>
          {chips.map((chip) => (
            <Row key={chip.key} gap="xxs" align="baseline">
              <Text variant="tiny" color="textFaint">
                {chip.label}
              </Text>
              <Text numeric variant="bodyStrong">
                {chip.value}
              </Text>
            </Row>
          ))}
        </Row>
      </SnapshotRow>,
    );
  }

  if ((review.analytes > 0 && review.latestAt) || blockedLabs > 0) {
    rows.push(
      <SnapshotRow
        key="labs"
        icon="flask-outline"
        title="آزمایش"
        when={
          labs.error || labIssues.error ? 'نیاز به بازخوانی' : latestLabAge ? `آخرین نمونه: ${latestLabAge}` : undefined
        }
        onPress={readOnly ? undefined : () => open('labs')}
      >
        {blockedLabs > 0 ? (
          <Text variant="caption" color="warning">
            ارتباط بیمار در {toPersianDigits(blockedLabs)} برگه نیاز به بررسی دارد؛ نتایج آن نمایش داده نمی‌شود.
          </Text>
        ) : null}
        {review.rows.length > 0 ? (
          <Row gap="md" wrap>
            {review.rows.slice(0, SHOWN).map((r) => {
              const age = formatRelativeTime(r.collectedAt, now);
              return (
                <LabResult
                  key={r.value.id}
                  analyte={r.value.analyte}
                  value={r.value.value}
                  flag={r.value.flag}
                  unit={r.value.unit}
                  when={joinLabels([r.specimen || r.panelName, age === latestLabAge ? null : age]) ?? undefined}
                />
              );
            })}
            <More count={review.rows.length - SHOWN} />
          </Row>
        ) : review.analytes > 0 ? (
          <Text variant="caption" color="textMuted">
            {labs.error || labIssues.error
              ? 'نتایج قبلی؛ نیاز به بازخوانی'
              : `آخرین نتیجه‌ی ${toPersianDigits(review.analytes)} آزمایش: بدون H یا L`}
          </Text>
        ) : null}
      </SnapshotRow>,
    );
  }

  if (running.length > 0) {
    rows.push(
      <SnapshotRow
        key="kardex"
        icon="medical-outline"
        title="کاردکس"
        when={orders.error ? 'نیاز به بازخوانی' : `${toPersianDigits(running.length)} دستور جاری`}
        onPress={readOnly ? undefined : () => open('kardex')}
      >
        <Row gap="sm" wrap>
          {running.slice(0, SHOWN).map((o) => (
            <Text key={o.id} variant="bodyStrong" ltr color={o.status === 'held' ? 'textFaint' : 'text'}>
              {o.status === 'held' ? `${o.name} (${ORDER_STATUS_LABELS.held})` : o.name}
            </Text>
          ))}
          <More count={running.length - SHOWN} />
        </Row>
      </SnapshotRow>,
    );
  }

  if (lastNote) {
    rows.push(
      <SnapshotRow
        key="note"
        icon="document-text-outline"
        title={joinLabels(['آخرین نوت', NOTE_TYPE_LABELS[lastNote.type]])}
        when={formatRelativeTime(lastNote.noteDate, now)}
        onPress={
          readOnly
            ? undefined
            : () => router.push({ pathname: '/patient/[id]/note', params: { id: patientId, noteId: lastNote.id } })
        }
      >
        <Text variant="caption" color="textMuted" numberOfLines={3}>
          {assessmentAndPlan(lastNote) || notePreview(lastNote) || lastNote.title || '—'}
        </Text>
      </SnapshotRow>,
    );
  }

  const sources = [vitals, labs, labIssues, orders, notes];
  const error = sources.find((source) => source.error)?.error;
  const loading = sources.some((source) => source.loading);
  if (rows.length === 0 && !error && !readOnly) return null;

  return (
    <>
      <SectionHeader title={readOnly ? 'خلاصهٔ پروندهٔ بیمار' : 'در یک نگاه'} />
      <ErrorNotice
        error={error}
        what="خلاصه‌ی بیمار"
        onRetry={() => sources.filter((source) => source.error).forEach((source) => source.retry())}
      />
      {readOnly && !error && (loading || !rows.length) ? (
        <Text variant="caption" color="textFaint">
          {loading ? 'در حال خواندن خلاصه…' : 'موردی برای نمایش در خلاصه نیست.'}
        </Text>
      ) : null}
      {rows.length > 0 ? (
        <Card padded={false}>
          {rows.map((row, i) => (
            <Column key={i} gap="none">
              {i > 0 ? <Divider /> : null}
              {row}
            </Column>
          ))}
        </Card>
      ) : null}
    </>
  );
}

/** A SOAP note's conclusion is what the next reader wants; the story is one tap away. */
function assessmentAndPlan(note: Pick<Note, 'type' | 'assessment' | 'plan'>): string {
  if (!SOAP_NOTE_TYPES.includes(note.type)) return '';
  return [note.assessment ? `A: ${note.assessment}` : null, note.plan ? `P: ${note.plan}` : null]
    .filter(Boolean)
    .join('\n');
}

function SnapshotRow({
  icon,
  title,
  when,
  onPress,
  children,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  when?: string;
  onPress?: () => void;
  children: ReactNode;
}) {
  const { colors, spacing } = useTheme();
  return (
    <Pressable
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      onPress={onPress}
      style={({ pressed }) => [{ padding: spacing.lg }, pressed && styles.pressed]}
    >
      <Row gap="md" align="flex-start">
        <Ionicons name={icon} size={18} color={colors.primary} style={styles.icon} />
        <Column gap="xs" style={styles.grow}>
          <Row justify="space-between" gap="sm">
            <Text variant="captionStrong" color="textMuted" style={styles.grow} numberOfLines={1}>
              {title}
            </Text>
            {when ? (
              <Text variant="tiny" color="textFaint">
                {when}
              </Text>
            ) : null}
          </Row>
          {children}
        </Column>
        {onPress ? <Ionicons name="chevron-back" size={16} color={colors.textFaint} style={styles.icon} /> : null}
      </Row>
    </Pressable>
  );
}

function LabResult({
  analyte,
  value,
  flag,
  unit,
  when,
}: {
  analyte: string;
  value: string | null;
  flag: LabFlag | null;
  unit: string | null;
  when?: string;
}) {
  const { colors } = useTheme();
  const tone = flagTone(flag);
  // A flagged value carries its letter; one that could not be read as a number carries "?".
  const mark = tone && flag ? FLAG_LABEL[flag] : '?';
  const color = tone === 'info' ? colors.info : tone === 'warning' ? colors.warning : colors.danger;
  return (
    <Column gap="xxs">
      <Text numeric variant="bodyStrong">
        <Text numeric variant="caption" color="textMuted">
          {analyte}{' '}
        </Text>
        <Text numeric variant="bodyStrong" style={{ color }}>
          {value ?? '—'} {mark}
        </Text>
        <Text variant="caption" color="textMuted" ltr={Boolean(unit?.trim())}>
          {' '}
          {unit?.trim() || 'واحد؟'}
        </Text>
      </Text>
      {when ? (
        <Text variant="tiny" color="textFaint">
          {when}
        </Text>
      ) : null}
    </Column>
  );
}

function More({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <Text variant="caption" color="textFaint">
      +{toPersianDigits(count)}
    </Text>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  icon: { marginTop: 2 },
  pressed: { opacity: 0.6 },
});
