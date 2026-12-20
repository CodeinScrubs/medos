import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { PatientForm } from '@/features/patients/patient-form';

export function NewPatientScreen() {
  const params = useLocalSearchParams<{ shiftId?: string }>();
  // An old draft never joins a shift merely because it was opened here.
  const [shiftId] = useState(() => (typeof params.shiftId === 'string' ? params.shiftId : undefined));
  return <PatientForm shiftId={shiftId} />;
}
