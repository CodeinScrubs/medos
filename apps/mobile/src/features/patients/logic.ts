import type { Patient } from '@/db/schema';
import { formatAge, formatJalali, fromIsoDate, toIsoDate } from '@/lib/jalali';
import {
  buildSearchText,
  joinLabels,
  normalizePersian,
  normalizePhone,
  parseDecimal,
  toPersianDigits,
} from '@/lib/persian';

import { AGE_UNITS, SEX_LABELS } from './labels';

/** Classify the whole entry and preserve qualified negatives such as NKDA. */
export function allergyEntryTone(text: string | null | undefined): 'neutral' | 'success' | 'danger' {
  if (!text?.trim()) return 'neutral';
  const phrase = normalizePersian(text)
    .replace(/[.،,]+$/, '')
    .trim();
  if (/^(nka|none|no (known )?allergies|ندارد|هیچ|بدون (الرژی|حساسیت)|(الرژی|حساسیت) ندارد)$/.test(phrase))
    return 'success';
  if (/^(nkda|nkfa|no (known )?(drug|food) allergies|(الرژی|حساسیت) (دارویی|غذایی) ندارد)$/.test(phrase))
    return 'neutral';
  return 'danger';
}

/**
 * What else someone types to find a patient on a ward: the problems on their
 * list ("CHF", "cellulitis") and where they lie now (ward, service, bed).
 * These live in other tables, so `features/patients/search-index.ts` reads
 * them and rebuilds the index whenever a diagnosis or an episode changes.
 */
export type PatientSearchContext = {
  diagnoses?: readonly string[];
  location?: readonly (string | null | undefined)[];
};

/**
 * The `searchText` index for a patient: every field someone might type to find
 * them. Rebuilt from the full merged row on every write — never from a partial
 * patch, or editing one field would drop the others from the index. The phone
 * is indexed in its normalised form, so "0912 000 0001", "+98912…" and
 * "۰۹۱۲۰۰۰" all find the same patient.
 */
export function patientSearchText(
  p: Partial<
    Pick<Patient, 'firstName' | 'lastName' | 'nationalId' | 'fileNumber' | 'phone' | 'summary' | 'city' | 'tags'>
  >,
  context: PatientSearchContext = {},
): string {
  return buildSearchText(
    p.firstName,
    p.lastName,
    p.nationalId,
    p.fileNumber,
    normalizePhone(p.phone),
    p.summary,
    p.city,
    p.tags ?? undefined,
    [...(context.diagnoses ?? [])],
    (context.location ?? []).filter((part): part is string => Boolean(part?.trim())),
  );
}

/** Statuses shown in the default "current" patient list. */
export const CURRENT_STATUSES = ['admitted', 'outpatient', 'followup'] as const;

/** Reported age is a whole number in its selected unit; never turn 24.5 into 245 or -1 into 1. */
export function parseAgeYears(input: string): { valid: boolean; value: number | null } {
  if (!input.trim()) return { valid: true, value: null };
  const value = parseDecimal(input);
  const valid = value !== null && Number.isSafeInteger(value) && value >= 0;
  return { valid, value: valid ? value : null };
}

type AgeRecord = Pick<Patient, 'birthDate' | 'ageYears'> &
  Partial<Pick<Patient, 'ageEstimate' | 'ageUnit' | 'ageRecordedOn'>>;

/** A reported age is a dated observation. Never extrapolate it or manufacture a DOB. */
export function patientAge(p: AgeRecord, now: Date): string {
  if (p.birthDate) return fromIsoDate(p.birthDate) ? formatAge(p.birthDate, null, now) : '—';
  const unit = p.ageUnit ?? 'year';
  const value = unit === 'year' ? p.ageYears : p.ageEstimate;
  if (value == null || !Number.isSafeInteger(value) || value < 0 || !Object.hasOwn(AGE_UNITS, unit)) return '—';
  const suffix = unit === 'year' ? 'ساله' : unit === 'month' ? 'ماهه' : unit === 'week' ? 'هفته‌ای' : 'روزه';
  const at = p.ageRecordedOn;
  if (at && (!fromIsoDate(at) || at > toIsoDate(now))) return '—';
  const when = at && at !== toIsoDate(now) ? ` در ${formatJalali(at)}` : '';
  return `حدود ${toPersianDigits(value)} ${suffix}${when}`;
}

/**
 * What tells this patient apart from another with the same name: age, sex and
 * file number. Shown next to the name wherever a patient is chosen or
 * confirmed — two "Ahmad Karimi"s, 35 and 62, looked identical in the capture
 * picker, the shift picker and the duplicate warning.
 */
export function patientIdentity(p: AgeRecord & Pick<Patient, 'sex' | 'fileNumber'>, now: Date = new Date()): string {
  const age = patientAge(p, now);
  return joinLabels([
    age !== '—' ? age : null,
    p.sex ? SEX_LABELS[p.sex] : null,
    p.fileNumber ? `پرونده ${p.fileNumber}` : null,
  ]);
}

/** The picker line under a patient's name: identity first, then their one-line summary. */
export function patientPickerSublabel(p: AgeRecord & Pick<Patient, 'sex' | 'fileNumber' | 'summary'>): string | null {
  return [patientIdentity(p), p.summary].filter(Boolean).join(' — ') || null;
}
