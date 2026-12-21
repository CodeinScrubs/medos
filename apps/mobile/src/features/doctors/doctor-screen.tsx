import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useNavigation } from 'expo-router/react-navigation';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { CollapsibleSection } from '@/components/collapsible-section';
import { useDatasetIntent } from '@/components/dataset-intent';
import { ErrorNotice } from '@/components/error-notice';
import { alertError } from '@/components/feedback';
import { ScreenOptions } from '@/components/screen-options';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Column,
  DataRow,
  EmptyState,
  IconButton,
  Row,
  Screen,
  Text,
} from '@/components/ui';
import { RATING_AXES, type Doctor, type DoctorProfile } from '@/db/schema';
import { useLive } from '@/db/use-live';
import { askPhotoSource, attachPhotos } from '@/features/attachments/capture';
import { ImageThumbnail } from '@/features/attachments/image-thumbnail';
import { topicsByTeacherQuery } from '@/features/knowledge/queries';
import { CallRow } from '@/features/patients/patient-header';
import { openInMaps, type PlaceDeviceOwner } from '@/features/places/actions';
import { placeQuery } from '@/features/places/queries';
import { datasetGeneration, withDatasetWrite } from '@/lib/dataset-write';
import { formatJalali, formatJalaliLong } from '@/lib/jalali';
import { toPersianDigits } from '@/lib/persian';
import { useTheme } from '@/theme';

import { callNumber, copyText, sendSms, sendTelegram, sendWhatsApp } from './actions';
import { RATING_STEP_LABELS, RELATIONSHIP_LABELS } from './labels';
import { doctorDisplayName, latestRating, ratedAxisCount, ratingAverage } from './logic';
import { OccasionsSection } from './occasions-section';
import { doctorPortraitsQuery, deleteDoctor, doctorQuery, setDoctorStarred } from './queries';
import { doctorProfileQuery, doctorRatingsQuery } from './ratings-queries';

/** Everything known about one colleague. Route param: `id`. */
export function DoctorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { spacing } = useTheme();
  const { generation, stale } = useDatasetIntent();

  const { data, error, retry } = useLive(doctorQuery(id ?? ''), [id]);
  const doctor = data?.[0];

  if (!doctor) {
    return (
      <Screen>
        <ScreenOptions options={{ title: 'پزشک' }} />
        <ErrorNotice error={error} what="پرونده‌ی پزشک" onRetry={retry} />
        {data && !error ? (
          <EmptyState
            icon="alert-circle-outline"
            title="پیدا نشد"
            description="ممکن است حذف شده باشد."
            action={<Button label="بازگشت" variant="ghost" onPress={() => router.back()} />}
          />
        ) : null}
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <ScreenOptions
        options={{
          title: doctorDisplayName(doctor),
          headerRight: () => (
            <Row gap="xxs">
              <IconButton
                icon={doctor.starred ? 'star' : 'star-outline'}
                label={doctor.starred ? 'برداشتن ستاره' : 'ستاره‌دار کردن'}
                disabled={stale || !!error}
                onPress={() =>
                  void withDatasetWrite(generation, () => setDoctorStarred(doctor.id, !doctor.starred)).catch((e) =>
                    alertError('تغییر ثبت نشد', e),
                  )
                }
              />
              <IconButton
                icon="create-outline"
                label="ویرایش"
                onPress={() => router.push({ pathname: '/doctor/edit', params: { doctorId: doctor.id } })}
              />
            </Row>
          ),
        }}
      />

      <Column gap="md" style={{ paddingTop: spacing.md }}>
        <ErrorNotice error={error} what="پرونده‌ی پزشک" onRetry={retry} />
        {stale ? (
          <Text variant="caption" color="danger">
            اطلاعات بازگردانی شده؛ برای تغییر، این پرونده را دوباره باز کنید.
          </Text>
        ) : null}
        <Header doctor={doctor} unavailable={!!error || stale} />
        <QuickActions doctor={doctor} generation={generation} stale={stale || !!error} />
        <RatingSection doctor={doctor} />
        <OccasionsSection doctor={doctor} generation={generation} stale={stale || !!error} />
        <TaughtSection doctor={doctor} />
        <ProfileSection doctor={doctor} />
        <ContactSection doctor={doctor} />
        <ReferralSection doctor={doctor} />

        {doctor.notes ? (
          <Card>
            <Column gap="xs">
              <Text variant="captionStrong" color="textMuted">
                یادداشت
              </Text>
              <Text variant="body">{doctor.notes}</Text>
            </Column>
          </Card>
        ) : null}

        <Button
          label="حذف پزشک"
          icon="trash-outline"
          variant="danger"
          disabled={stale || !!error}
          full
          onPress={() =>
            Alert.alert('حذف این پزشک؟', `${doctorDisplayName(doctor)} از فهرست برداشته می‌شود.`, [
              { text: 'انصراف', style: 'cancel' },
              {
                text: 'حذف',
                style: 'destructive',
                onPress: () => {
                  // `deleteDoctor` cancels the alarms and takes the occasions.
                  void withDatasetWrite(generation, () => deleteDoctor(doctor.id))
                    .then(() => router.back())
                    .catch((error: unknown) => alertError('حذف نشد', error));
                },
              },
            ])
          }
        />
      </Column>
    </Screen>
  );
}

function Header({ doctor, unavailable }: { doctor: Doctor; unavailable: boolean }) {
  const router = useRouter();
  const navigation = useNavigation();
  const { generation } = useDatasetIntent();
  const photos = useLive(doctorPortraitsQuery(doctor.id), [doctor.id]);
  const [busy, setBusy] = useState(false);
  const picking = useRef(false);
  function addPhoto() {
    if (picking.current || unavailable || !navigation.isFocused()) return;
    askPhotoSource((source) => {
      if (picking.current || !navigation.isFocused()) return;
      picking.current = true;
      setBusy(true);
      void withDatasetWrite(generation, () =>
        attachPhotos({ source, entityType: 'doctor', entityId: doctor.id, kind: 'photo' }),
      )
        .catch((e) => alertError('عکس ذخیره نشد', e))
        .finally(() => {
          picking.current = false;
          setBusy(false);
        });
    });
  }
  const photo = photos.data?.[0];
  const { colors } = useTheme();
  return (
    <Column gap="xs">
      <ErrorNotice error={photos.error} onRetry={photos.retry} what="عکس پزشک" />
      <Row gap="md">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={photo ? 'نمایش عکس پزشک' : 'افزودن عکس پزشک'}
          disabled={unavailable || busy}
          onPress={() =>
            photo ? router.push({ pathname: '/media/[attachmentId]', params: { attachmentId: photo.id } }) : addPhoto()
          }
        >
          {photo ? (
            <ImageThumbnail attachment={photo} width={64} height={64} radius={32} />
          ) : (
            <Avatar first={doctor.firstName} last={doctor.lastName} size={56} />
          )}
        </Pressable>
        <Column gap="xxs" style={styles.grow}>
          <Row gap="xs">
            <Text variant="title" numberOfLines={2} style={styles.grow}>
              {doctorDisplayName(doctor)}
            </Text>
            {doctor.starred && <Ionicons name="star" size={16} color={colors.warning} />}
          </Row>
          {doctor.specialtyText ? (
            <Text variant="caption" color="textMuted">
              {doctor.specialtyText}
            </Text>
          ) : null}
          <Row gap="xs">
            <Badge label={RELATIONSHIP_LABELS[doctor.relationship]} />
            {doctor.academicRank ? <Badge label={doctor.academicRank} tone="info" /> : null}
            {doctor.acceptsReferrals ? <Badge label="ارجاع می‌پذیرد" tone="success" /> : null}
          </Row>
        </Column>
        <IconButton
          label={photo ? 'تغییر عکس پزشک' : 'افزودن عکس پزشک'}
          icon="camera-outline"
          disabled={busy || unavailable}
          onPress={addPhoto}
        />
      </Row>
    </Column>
  );
}

function QuickActions({ doctor, generation, stale }: { doctor: Doctor; generation: number; stale: boolean }) {
  const navigation = useNavigation();
  const {
    data: places,
    error: placeError,
    retry: retryPlace,
  } = useLive(placeQuery(doctor.primaryPlaceId), [doctor.primaryPlaceId]);
  const place = places?.[0];
  const ready = !stale && !placeError && places !== undefined && !!place && place.id === doctor.primaryPlaceId;
  const latest = useRef({ ready, place, doctorId: doctor.id });
  useLayoutEffect(() => {
    latest.current = { ready, place, doctorId: doctor.id };
  }, [ready, place, doctor.id]);
  const mounted = useRef(true);
  const acting = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  function openShownMap(shown: NonNullable<typeof place>) {
    const owns = () =>
      mounted.current &&
      generation === datasetGeneration() &&
      navigation.isFocused() &&
      latest.current.ready &&
      latest.current.doctorId === doctor.id &&
      latest.current.place?.id === shown.id &&
      latest.current.place?.expectedBasis === shown.expectedBasis;
    if (!owns() || acting.current) return;
    acting.current = true;
    const owner: PlaceDeviceOwner = { generation, expectedBasis: shown.expectedBasis, owns };
    void withDatasetWrite(generation, async () => {
      const currentDoctor = (await doctorQuery(doctor.id))[0];
      if (!currentDoctor || currentDoctor.primaryPlaceId !== shown.id)
        throw new Error('پزشک یا مکان اصلی تغییر کرده است؛ دوباره انتخاب کنید.');
      if (owns()) await openInMaps(shown, owner);
    })
      .catch((error: unknown) => {
        if (owns()) alertError('نقشه باز نشد', error);
      })
      .finally(() => {
        acting.current = false;
        if (mounted.current) retryPlace();
      });
  }
  const phone = doctor.phone || doctor.phoneAlt || doctor.officePhone;

  const actions: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }[] = [];
  if (phone) {
    actions.push({ icon: 'call', label: 'تماس', onPress: () => void callNumber(phone) });
    actions.push({ icon: 'chatbubble-outline', label: 'پیامک', onPress: () => void sendSms(phone, '') });
  }
  if (doctor.whatsapp || phone) {
    actions.push({
      icon: 'logo-whatsapp',
      label: 'واتس‌اپ',
      onPress: () => void sendWhatsApp(doctor.whatsapp || phone, ''),
    });
  }
  if (doctor.telegram) {
    actions.push({
      icon: 'paper-plane-outline',
      label: 'تلگرام',
      onPress: () => void sendTelegram(doctor.telegram, ''),
    });
  }
  if (phone)
    actions.push({
      icon: 'copy-outline',
      label: 'کپی شماره',
      onPress: () => void copyText(phone).catch((e) => alertError('کپی نشد', e)),
    });
  if (actions.length === 0 && !placeError && !place) return null;

  return (
    <Column gap="xs">
      <ErrorNotice error={placeError} what="مکان پزشک" onRetry={retryPlace} />
      <Row gap="sm" wrap>
        {actions.map((a) => (
          <ActionButton key={a.label} {...a} />
        ))}
        {place && doctor.primaryPlaceId !== null ? (
          <ActionButton icon="map-outline" label="نقشه" onPress={() => openShownMap(place)} />
        ) : null}
      </Row>
    </Column>
  );
}

function ActionButton({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  const { colors, radii, spacing } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: radii.md,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
        },
        pressed && styles.pressed,
      ]}
    >
      <Row gap="xs">
        <Ionicons name={icon} size={16} color={colors.primary} />
        <Text variant="caption">{label}</Text>
      </Row>
    </Pressable>
  );
}

function RatingSection({ doctor }: { doctor: Doctor }) {
  const router = useRouter();
  const { colors, radii, spacing } = useTheme();
  const { data } = useLive(doctorRatingsQuery(doctor.id), [doctor.id]);
  const ratings = data ?? [];
  const current = latestRating(ratings);
  const average = ratingAverage(current ?? undefined);

  return (
    <CollapsibleSection
      title="امتیاز شخصی"
      icon="star-outline"
      subtitle={average == null ? 'هنوز امتیازی ثبت نشده' : `${toPersianDigits(average)} از ۵`}
      defaultOpen={Boolean(current)}
      filledCount={ratings.length}
    >
      <Column gap="md">
        {current ? (
          <Column gap="sm">
            {RATING_AXES.map((axis) => {
              const value = current[axis.key];
              return (
                <Row key={axis.key} gap="sm" justify="space-between">
                  <Text variant="caption" color="textMuted" style={styles.grow}>
                    {axis.labelFa}
                  </Text>
                  {value == null ? (
                    <Text variant="caption" color="textFaint">
                      —
                    </Text>
                  ) : (
                    <Row gap="xxs">
                      {[1, 2, 3, 4, 5].map((step) => (
                        <View
                          key={step}
                          style={{
                            width: 14,
                            height: 6,
                            borderRadius: radii.xs,
                            backgroundColor: step <= value ? colors.primary : colors.borderStrong,
                          }}
                        />
                      ))}
                      <Text variant="tiny" color="textMuted" style={{ marginStart: spacing.xs }}>
                        {RATING_STEP_LABELS[value]}
                      </Text>
                    </Row>
                  )}
                </Row>
              );
            })}
            {current.reasoning ? <Text variant="body">{current.reasoning}</Text> : null}
            <Text variant="tiny" color="textFaint">
              ثبت {formatJalali(current.ratedAt)} — {toPersianDigits(ratedAxisCount(current))} معیار از{' '}
              {toPersianDigits(RATING_AXES.length)}
            </Text>
          </Column>
        ) : null}

        {ratings.length > 1 ? (
          <Column gap="xs">
            <Text variant="captionStrong" color="textMuted">
              امتیازهای قبلی
            </Text>
            {ratings.slice(1).map((r) => (
              <Row key={r.id} gap="sm" justify="space-between">
                <Text variant="caption" color="textMuted">
                  {formatJalali(r.ratedAt)}
                </Text>
                <Text variant="caption">{ratingAverage(r) == null ? '—' : toPersianDigits(ratingAverage(r)!)}</Text>
              </Row>
            ))}
          </Column>
        ) : null}

        <Button
          label="امتیاز جدید"
          icon="add"
          variant="secondary"
          full
          onPress={() => router.push({ pathname: '/doctor/rate', params: { doctorId: doctor.id } })}
        />
      </Column>
    </CollapsibleSection>
  );
}

/** What this person taught me — the other half of the link the topics carry. */
function TaughtSection({ doctor }: { doctor: Doctor }) {
  const router = useRouter();
  const { data } = useLive(topicsByTeacherQuery(doctor.id), [doctor.id]);
  const rows = data ?? [];
  if (rows.length === 0) return null;

  return (
    <CollapsibleSection title="از ایشان یاد گرفته‌ام" icon="book-outline" filledCount={rows.length} defaultOpen>
      <Column gap="xs">
        {rows.slice(0, 10).map((topic) => (
          <Pressable
            key={topic.id}
            onPress={() => router.push({ pathname: '/knowledge/topic/[id]', params: { id: topic.id } })}
          >
            <Row gap="sm" justify="space-between">
              <Text variant="body" numberOfLines={1} style={styles.grow}>
                {topic.title}
              </Text>
              {topic.taughtAt ? (
                <Text variant="tiny" color="textFaint">
                  {formatJalali(topic.taughtAt)}
                </Text>
              ) : null}
            </Row>
          </Pressable>
        ))}
      </Column>
    </CollapsibleSection>
  );
}

function ProfileSection({ doctor }: { doctor: Doctor }) {
  const router = useRouter();
  const { data } = useLive(doctorProfileQuery(doctor.id), [doctor.id]);
  const profile = data?.[0];
  const filled = profile ? countFilled(profile) : 0;

  return (
    <CollapsibleSection
      title="پروفایل شخصی"
      icon="heart-outline"
      subtitle={filled === 0 ? 'زادگاه، دانشگاه، علایق، سبک ارتباط' : undefined}
      defaultOpen={filled > 0}
      filledCount={filled}
    >
      <Column gap="xs">
        {profile ? (
          <>
            <DataRow label="تاریخ تولد" value={profile.birthDate ? formatJalaliLong(profile.birthDate) : null} />
            <DataRow label="زادگاه" value={profile.hometown} />
            <DataRow label="دانشگاه" value={profile.almaMater} />
            <DataRow label="سال فارغ‌التحصیلی" value={profile.graduationYear} />
            <DataRow label="علایق" value={(profile.interests ?? []).join('، ') || null} />
            <DataRow label="موضوع‌های مورد علاقه" value={profile.favoriteTopics} />
            <DataRow label="خوشش نمی‌آید از" value={profile.dislikes} />
            <DataRow label="خانواده" value={profile.familyNotes} />
            <DataRow label="چطور آشنا شدیم" value={profile.howWeMet} />
            <DataRow label="خاطره‌ها" value={profile.memorableMoments} />
            <DataRow label="سبک ارتباط" value={profile.communicationStyle} />
            <DataRow label="یادداشت" value={profile.personalNotes} />
          </>
        ) : null}
        <Button
          label={profile ? 'ویرایش پروفایل' : 'تکمیل پروفایل'}
          icon="create-outline"
          variant="secondary"
          full
          onPress={() => router.push({ pathname: '/doctor/profile', params: { doctorId: doctor.id } })}
        />
      </Column>
    </CollapsibleSection>
  );
}

function ContactSection({ doctor }: { doctor: Doctor }) {
  const fields = [doctor.phone, doctor.phoneAlt, doctor.extension, doctor.email, doctor.whatsapp, doctor.telegram];
  if (fields.every((f) => !f)) return null;
  return (
    <CollapsibleSection title="تماس" icon="call-outline" filledCount={fields.filter(Boolean).length}>
      <Column gap="xs">
        {doctor.phone ? <CallRow label="موبایل" phone={doctor.phone} /> : null}
        {doctor.phoneAlt ? <CallRow label="شماره‌ی دوم" phone={doctor.phoneAlt} /> : null}
        <DataRow label="داخلی" value={doctor.extension} ltr />
        <DataRow label="واتس‌اپ" value={doctor.whatsapp} ltr />
        <DataRow label="تلگرام" value={doctor.telegram} ltr />
        <DataRow label="ایمیل" value={doctor.email} ltr />
      </Column>
    </CollapsibleSection>
  );
}

function ReferralSection({ doctor }: { doctor: Doctor }) {
  const { data: places } = useLive(placeQuery(doctor.primaryPlaceId ?? ''), [doctor.primaryPlaceId]);
  const place = places?.[0];
  const fields = [
    place?.name,
    doctor.officeAddress,
    doctor.officeHours,
    doctor.officePhone,
    doctor.visitFee,
    (doctor.insurances ?? []).join('، '),
    doctor.referralNotes,
  ];
  if (fields.every((f) => !f) && !doctor.acceptsReferrals) return null;

  return (
    <CollapsibleSection title="مطب و ارجاع" icon="business-outline" filledCount={fields.filter(Boolean).length}>
      <Column gap="xs">
        <DataRow label="مرکز اصلی" value={place?.name ?? null} />
        <DataRow label="آدرس مطب" value={doctor.officeAddress} />
        <DataRow label="ساعات مطب" value={doctor.officeHours} />
        {doctor.officePhone ? <CallRow label="تلفن مطب" phone={doctor.officePhone} /> : null}
        <DataRow label="تعرفه" value={doctor.visitFee} />
        <DataRow label="بیمه‌ها" value={(doctor.insurances ?? []).join('، ') || null} />
        <DataRow label="یادداشت ارجاع" value={doctor.referralNotes} />
      </Column>
    </CollapsibleSection>
  );
}

function countFilled(profile: DoctorProfile): number {
  const values = [
    profile.birthDate,
    profile.hometown,
    profile.almaMater,
    profile.graduationYear,
    profile.familyNotes,
    (profile.interests ?? []).join(''),
    profile.favoriteTopics,
    profile.dislikes,
    profile.howWeMet,
    profile.memorableMoments,
    profile.communicationStyle,
    profile.personalNotes,
  ];
  return values.filter(Boolean).length;
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  pressed: { opacity: 0.7 },
});
