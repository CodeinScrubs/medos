import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { useLive } from '@/db/use-live';
import { PatientForm } from '@/features/patients/patient-form';
import { activeShiftQuery } from '@/features/shifts/queries';

export function NewPatientScreen() {
  const params = useLocalSearchParams<{ shiftId?: string; inpatient?: string }>();
  // An old draft never joins a shift merely because it was opened here.
  const [shiftId] = useState(() => (typeof params.shiftId === 'string' ? params.shiftId : undefined));
  return shiftId ? (
    <ShiftIntake shiftId={shiftId} />
  ) : (
    <PatientForm shiftWard={params.inpatient === '1' ? '' : undefined} />
  );
}

function ShiftIntake({ shiftId }: { shiftId: string }) {
  const { data, error } = useLive(activeShiftQuery(), []);
  const [ward, setWard] = useState<string>();
  if (ward === undefined) {
    if (data || error) setWard(data?.[0]?.id === shiftId ? (data[0].ward ?? '') : '');
    return null;
  }
  return <PatientForm shiftId={shiftId} shiftWard={ward} />;
}
