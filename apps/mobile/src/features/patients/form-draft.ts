import { z } from 'zod';

import type { Patient } from '@/db/schema';
import { withAssumedHour } from '@/features/encounters/logic';
import { validateDateInput } from '@/lib/date-input';
import { fromIsoDate, parseJalaliInput, toIsoDate, toJalali } from '@/lib/jalali';
import { normalizePhone, toLatinDigits, toPersianDigits } from '@/lib/persian';
import { parseClock } from '@/lib/time';

import { parseAgeYears } from './logic';

const fieldsSchema = z
  .object({
    firstName: z.string(),
    lastName: z.string(),
    sex: z.enum(['male', 'female', 'other']).nullable(),
    birthDateText: z.string(),
    // Keep the old raw key so an interrupted pre-upgrade form remains readable.
    ageYears: z.string(),
    ageUnit: z.enum(['year', 'month', 'week', 'day']).default('year'),
    ageRecordedOn: z
      .string()
      .refine((value) => !!fromIsoDate(value))
      .nullable()
      .default(null),
    status: z.enum(['admitted', 'outpatient', 'followup', 'discharged', 'archived', 'deceased']),
    intakeWard: z.string().default(''),
    intakeBed: z.string().default(''),
    intakeDate: z.string().default(''),
    intakeClock: z.string().default(''),
    summary: z.string(),
    nationalId: z.string(),
    fileNumber: z.string(),
    phone: z.string(),
    city: z.string(),
    address: z.string(),
    bloodType: z.string(),
    allergies: z.string(),
    pastMedicalHistory: z.string(),
    drugHistory: z.string(),
    habitualHistory: z.string(),
    familyHistory: z.string(),
  })
  .strict();
const documentSchema = z
  .object({ version: z.literal(1), fields: fieldsSchema, base: fieldsSchema.nullable() })
  .strict();
export type PatientFormFields = z.infer<typeof fieldsSchema>;
export type PatientFormDocument = z.infer<typeof documentSchema>;
export type PatientFormErrors = Partial<Record<keyof PatientFormFields, string>>;
export const PATIENT_FORM_LABELS: Record<keyof PatientFormFields, string> = {
  firstName: 'نام',
  lastName: 'نام خانوادگی',
  sex: 'جنسیت',
  birthDateText: 'تاریخ تولد',
  ageYears: 'سن',
  ageUnit: 'واحد سن',
  ageRecordedOn: 'تاریخ ثبت سن',
  status: 'وضعیت',
  intakeWard: 'بخش',
  intakeBed: 'تخت',
  intakeDate: 'تاریخ بستری',
  intakeClock: 'ساعت بستری',
  summary: 'خلاصه‌ی یک‌خطی',
  nationalId: 'کد ملی',
  fileNumber: 'شماره پرونده',
  phone: 'تلفن',
  city: 'شهر',
  address: 'آدرس',
  bloodType: 'گروه خونی',
  allergies: 'آلرژی',
  pastMedicalHistory: 'سابقه بیماری',
  drugHistory: 'سابقه دارویی',
  habitualHistory: 'عادات',
  familyHistory: 'سابقه خانوادگی',
};

export function initialPatientFields(patient?: Patient): PatientFormFields {
  const date = fromIsoDate(patient?.birthDate);
  const j = date ? toJalali(date) : null;
  const estimate = patient?.ageUnit && patient.ageUnit !== 'year' ? patient.ageEstimate : patient?.ageYears;
  return {
    firstName: patient?.firstName ?? '',
    lastName: patient?.lastName ?? '',
    sex: patient?.sex ?? null,
    birthDateText: j
      ? toPersianDigits(`${j.jy}/${String(j.jm).padStart(2, '0')}/${String(j.jd).padStart(2, '0')}`)
      : '',
    ageYears: estimate != null ? String(estimate) : '',
    ageUnit: patient?.ageUnit ?? 'year',
    ageRecordedOn: patient?.ageRecordedOn ?? null,
    status: patient?.status ?? 'outpatient',
    intakeWard: '',
    intakeBed: '',
    intakeDate: '',
    intakeClock: '',
    summary: patient?.summary ?? '',
    nationalId: patient?.nationalId ?? '',
    fileNumber: patient?.fileNumber ?? '',
    phone: patient?.phone ?? '',
    city: patient?.city ?? '',
    address: patient?.address ?? '',
    bloodType: patient?.bloodType ?? '',
    allergies: patient?.allergies ?? '',
    pastMedicalHistory: patient?.pastMedicalHistory ?? '',
    drugHistory: patient?.drugHistory ?? '',
    habitualHistory: patient?.habitualHistory ?? '',
    familyHistory: patient?.familyHistory ?? '',
  };
}

/** Schema errors never include the raw document in an error/log. Unknown versions remain untouched. */
export function decodePatientForm(body: string): PatientFormDocument {
  try {
    return documentSchema.parse(JSON.parse(body));
  } catch {
    throw new Error('پیش‌نویس قابل خواندن نیست؛ اطلاعات ذخیره‌شده تغییر نکرد.');
  }
}
export function encodePatientForm(document: PatientFormDocument): string {
  return JSON.stringify(decodePatientForm(JSON.stringify(document)));
}
export function patientFormErrors(fields: PatientFormFields, now: Date): PatientFormErrors {
  const errors: PatientFormErrors = {};
  if (!fields.firstName.trim()) errors.firstName = 'نام لازم است';
  if (!fields.lastName.trim()) errors.lastName = 'نام خانوادگی لازم است';
  if (!parseAgeYears(fields.ageYears).valid) errors.ageYears = 'سن را با عدد صحیح و غیرمنفی بنویسید';
  const date = validateDateInput(fields.birthDateText, { required: false, allowFuture: false, now });
  if (!date.valid)
    errors.birthDateText = date.reason === 'future' ? 'تاریخ تولد در آینده است' : 'تاریخ تولد معتبر نیست';
  if (fields.status === 'admitted') {
    const admission = validateDateInput(fields.intakeDate, {
      required: !!fields.intakeClock.trim(),
      allowFuture: false,
      now,
    });
    if (!admission.valid) errors.intakeDate = 'تاریخ بستری معتبر نیست';
    if (fields.intakeClock.trim() && !parseClock(fields.intakeClock)) errors.intakeClock = 'ساعت معتبر نیست';
    if (
      admission.valid &&
      !errors.intakeClock &&
      fields.intakeClock.trim() &&
      (intakeTime(fields, now)?.getTime() ?? 0) > now.getTime()
    )
      errors.intakeClock = 'ساعت بستری در آینده است';
  }
  return errors;
}

/** No date means unknown. Only a known day can carry an assumed clock. */
export function intakeTime(fields: PatientFormFields, now: Date): Date | null {
  const day = parseJalaliInput(fields.intakeDate, now);
  if (!day) return null;
  const clock = parseClock(fields.intakeClock);
  if (!clock) return withAssumedHour(day);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), clock[0], clock[1]);
}

/** Call only after validating current input. Base snapshots may include a historically future date. */
export function patientFormValues(fields: PatientFormFields, now: Date) {
  const date = parseJalaliInput(fields.birthDateText, now);
  const estimate = parseAgeYears(fields.ageYears).value;
  return {
    firstName: fields.firstName.trim(),
    lastName: fields.lastName.trim(),
    sex: fields.sex,
    birthDate: date ? toIsoDate(date) : null,
    ageYears: fields.ageUnit === 'year' ? estimate : null,
    ageEstimate: fields.ageUnit !== 'year' ? estimate : null,
    ageUnit: estimate == null ? null : fields.ageUnit,
    ageRecordedOn: estimate == null ? null : fields.ageRecordedOn,
    status: fields.status,
    summary: fields.summary.trim() || null,
    nationalId: toLatinDigits(fields.nationalId).replace(/\D/g, '') || null,
    fileNumber: fields.fileNumber.trim() || null,
    phone: normalizePhone(fields.phone) || null,
    city: fields.city.trim() || null,
    address: fields.address.trim() || null,
    bloodType: fields.bloodType || null,
    allergies: fields.allergies.trim() || null,
    pastMedicalHistory: fields.pastMedicalHistory.trim() || null,
    drugHistory: fields.drugHistory.trim() || null,
    habitualHistory: fields.habitualHistory.trim() || null,
    familyHistory: fields.familyHistory.trim() || null,
  };
}
export type PatientFormValues = ReturnType<typeof patientFormValues>;

/** Only local edits are published; unrelated background edits, flags and tags survive. */
export function patientFormPatch(
  document: PatientFormDocument,
  current: Patient,
  now: Date,
): Partial<PatientFormValues> {
  if (!document.base) throw new Error('مبنای ویرایش پرونده پیدا نشد.');
  const base = patientFormValues(document.base, now);
  const desired = patientFormValues(document.fields, now);
  const latest = patientFormValues(initialPatientFields(current), now);
  // A concurrent unit edit must never reinterpret a local magnitude or detach its date.
  const ageKeys = ['ageYears', 'ageEstimate', 'ageUnit', 'ageRecordedOn'] as const;
  const age = (row: PatientFormValues) => JSON.stringify(ageKeys.map((k) => row[k]));
  if (age(desired) !== age(base) && age(latest) !== age(base) && age(latest) !== age(desired))
    throw new PatientFormConflict();
  const patch: Partial<PatientFormValues> = {};
  for (const key of Object.keys(desired) as (keyof PatientFormValues)[]) {
    if (desired[key] === base[key]) continue;
    if (latest[key] !== base[key] && latest[key] !== desired[key]) throw new PatientFormConflict();
    Object.assign(patch, { [key]: desired[key] });
  }
  return patch;
}
export class PatientFormConflict extends Error {
  constructor(message = 'پیش‌نویس یا پرونده تغییر کرده است؛ نسخه‌ها را بررسی کنید.') {
    super(message);
    this.name = 'PatientFormConflict';
  }
}

/** Explicitly keep local changed fields after showing the current chart to the owner. */
export function rebasePatientForm(document: PatientFormDocument, current: Patient | null): PatientFormDocument {
  if (!current) return { ...document, base: null };
  if (!document.base) throw new PatientFormConflict();
  const base = initialPatientFields(current);
  const fields = { ...base };
  for (const key of Object.keys(fields) as (keyof PatientFormFields)[]) {
    if (document.fields[key] !== document.base[key]) Object.assign(fields, { [key]: document.fields[key] });
  }
  if (
    document.fields.ageYears !== document.base.ageYears ||
    document.fields.ageUnit !== document.base.ageUnit ||
    document.fields.ageRecordedOn !== document.base.ageRecordedOn
  ) {
    fields.ageYears = document.fields.ageYears;
    fields.ageUnit = document.fields.ageUnit;
    fields.ageRecordedOn = document.fields.ageRecordedOn;
  }
  return { version: 1, base, fields };
}
