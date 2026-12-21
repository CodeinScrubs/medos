import { useNavigation } from 'expo-router/react-navigation';
import { useState } from 'react';

import { useDatasetIntent } from '@/components/dataset-intent';
import { ErrorNotice } from '@/components/error-notice';
import { PickerModal } from '@/components/picker-modal';
import { SelectField } from '@/components/ui';
import { useLive } from '@/db/use-live';
import { doctorDisplayName } from '@/features/doctors/logic';
import { doctorsQuery, quickCreateDoctor } from '@/features/doctors/queries';
import { withDatasetWrite } from '@/lib/dataset-write';
import { formatPhone, joinLabels } from '@/lib/persian';

export function ConsultDoctorField({
  id,
  disabled,
  change,
}: {
  id: string | null;
  disabled: boolean;
  change: (id: string | null) => void;
}) {
  const navigation = useNavigation();
  const { generation, stale } = useDatasetIntent();
  const [open, setOpen] = useState(false);
  const { data, error, retry } = useLive(doctorsQuery());
  const items = (data ?? []).map((d) => ({
    id: d.id,
    label: doctorDisplayName(d),
    sublabel: joinLabels([d.specialtyText, formatPhone(d.phone || d.phoneAlt || d.officePhone)]),
    keywords: d.searchText,
  }));
  const locked = disabled || stale || !!error;
  return (
    <>
      <ErrorNotice error={error} onRetry={retry} what="پزشکان" />
      <SelectField
        label="پزشک پاسخ‌دهنده"
        icon="person-outline"
        placeholder="انتخاب یا افزودن"
        value={id ? (items.find((d) => d.id === id)?.label ?? (data ? 'پزشک در دسترس نیست' : '…')) : null}
        onPress={() => !locked && setOpen(true)}
        onClear={() => !locked && change(null)}
      />
      <PickerModal
        visible={open}
        title="پزشک پاسخ‌دهنده"
        items={items}
        selectedId={id}
        onClose={() => setOpen(false)}
        onSelect={(item) => {
          if (!locked && navigation.isFocused()) change(item.id);
          setOpen(false);
        }}
        onCreate={async (name) =>
          withDatasetWrite(generation, async () => {
            if (locked || !navigation.isFocused()) throw new Error('فرم در دسترس نیست.');
            return quickCreateDoctor(name);
          })
        }
        createLabel="افزودن پزشک"
        emptyText="نام پزشک را بنویسید."
      />
    </>
  );
}
