import { requireOptionalNativeModule } from 'expo';

type SelectedPhone = { name: string; phone: string };
export async function pickContactPhone(): Promise<SelectedPhone | null> {
  const picker = requireOptionalNativeModule<{ pick: () => Promise<SelectedPhone | null> }>('MedosContact');
  if (!picker) throw new Error('Phone picker unavailable');
  return picker.pick();
}
