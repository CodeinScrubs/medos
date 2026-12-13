import { useRouter } from 'expo-router';

import { ErrorNotice } from '@/components/error-notice';
import { Button, Card, Column, Text } from '@/components/ui';
import { useSetting } from '@/db/use-setting';
import { useTheme } from '@/theme';

import { backupFreshness } from './logic';
import { backupLastSuccessAt } from './settings';

/**
 * On Today when there is no backup, or the newest is days old.
 *
 * The backup screen already said so, but only to someone who went looking
 * under «بیشتر»; an hour of records could go in with nothing outside the
 * phone and nothing on the first screen to mention it. Silent once a recent
 * backup exists.
 */
export function BackupNudge({ now }: { now: number }) {
  const router = useRouter();
  const { colors, spacing } = useTheme();
  const last = useSetting(backupLastSuccessAt);
  if (last.error) return <ErrorNotice error={last.error} what="وضعیت بکاپ" onRetry={last.retry} />;
  if (!last.loaded) return null;
  const freshness = backupFreshness(last.value, now);
  if (freshness === 'fresh') return null;

  const never = freshness === 'never';
  return (
    <Card
      style={{
        marginTop: spacing.lg,
        borderColor: never ? colors.danger : colors.warning,
        borderWidth: 1,
      }}
    >
      <Column gap="sm">
        <Text variant="subheading" color={never ? 'danger' : 'warning'}>
          {never ? 'تحویل بکاپ روی این گوشی ثبت نشده' : 'زمان آخرین بکاپ را بررسی کنید'}
        </Text>
        <Text variant="caption" color="textMuted">
          {never
            ? 'رمز و پوشهٔ بکاپ را بررسی کنید و یک نسخهٔ کامل بگیرید.'
            : 'بکاپ خودکار فقط وقتی اپ باز می‌شود اجرا می‌شود؛ یک بکاپ کامل همین حالا بگیرید.'}
        </Text>
        <Button
          label="رفتن به پشتیبان‌گیری"
          icon="cloud-upload-outline"
          variant="secondary"
          size="sm"
          onPress={() => router.push('/backup')}
        />
      </Column>
    </Card>
  );
}
