import { and, desc, eq, getTableColumns, inArray, isNotNull, isNull, or, type SQL } from 'drizzle-orm';

import { auditInTransaction } from '@/db/audit';
import { db, type Database, type DbTransaction } from '@/db/client';
import { clinicalHistorySequence, withClinicalHistory } from '@/db/clinical-history';
import { patientContacts, patients, type NewPatient, type Patient, type PatientStatus } from '@/db/schema';
import { contains, matchesSearch } from '@/db/search';
import { activeEncounterQuery, statusFor } from '@/features/encounters/status';
import { cancelPatientReminders, rescheduleReminders } from '@/features/followups/queries';
import { repairTaskReminders } from '@/features/tasks/reminder-queries';
import { requireDeletedRecord } from '@/lib/deleted-record';
import { formBasis } from '@/lib/form-document';
import { newId, softDelete, stamps, touch } from '@/lib/ids';
import { buildSearchText, normalizePhone } from '@/lib/persian';

import { patientSearchText } from './logic';
import { patientSearchContext } from './search-index';

/** Rows the user has deleted are excluded from every list in the app. */
const alive = isNull(patients.deletedAt);

/* -------------------------------------------------------------------------- */
/*  Reading                                                                     */
/* -------------------------------------------------------------------------- */

export type PatientFilter = {
  search?: string;
  statuses?: PatientStatus[];
  starredOnly?: boolean;
};

/**
 * Build the WHERE clause for the patient list. Search matches every term
 * independently (see `matchesSearch`), which is what makes it forgiving when
 * typing one-handed on a ward.
 */
export function patientFilterClause(filter: PatientFilter): SQL | undefined {
  const clauses: (SQL | undefined)[] = [alive];

  if (filter.statuses?.length) {
    clauses.push(inArray(patients.status, filter.statuses));
  }
  if (filter.starredOnly) {
    clauses.push(eq(patients.starred, true));
  }
  clauses.push(...matchesSearch(patients.searchText, filter.search));

  return and(...clauses);
}

/** Query object for the patient list. Pass to `useLive` to stay reactive. */
export function patientListQuery(filter: PatientFilter = {}) {
  return db
    .select()
    .from(patients)
    .where(patientFilterClause(filter))
    .orderBy(desc(patients.starred), desc(patients.updatedAt));
}

export function patientQuery(id: string) {
  return db
    .select()
    .from(patients)
    .where(and(alive, eq(patients.id, id)))
    .limit(1);
}

/** The trash: deleted patients, most recently deleted first. */
export function deletedPatientsQuery(limit = 50) {
  return db
    .select()
    .from(patients)
    .where(isNotNull(patients.deletedAt))
    .orderBy(desc(patients.deletedAt), desc(patients.id))
    .limit(limit);
}

export function patientContactsQuery(patientId: string) {
  return db
    .select({
      ...getTableColumns(patientContacts),
      clinicalSequence: clinicalHistorySequence('contact', patientContacts.id),
    })
    .from(patientContacts)
    .where(and(eq(patientContacts.patientId, patientId), isNull(patientContacts.deletedAt)))
    .orderBy(desc(patientContacts.isPrimary));
}
export type ShownPatientContact = Awaited<ReturnType<typeof patientContactsQuery>>[number];

/** Used by the duplicate check when creating a patient. */
export function possibleDuplicatesQuery(
  firstName: string,
  lastName: string,
  nationalId?: string | null,
  handle: Pick<Database, 'select'> = db,
) {
  const byName = buildSearchText(firstName, lastName);

  const clauses: SQL[] = [];
  if (byName) clauses.push(contains(patients.searchText, byName));
  if (nationalId) clauses.push(eq(patients.nationalId, nationalId));

  return handle
    .select()
    .from(patients)
    .where(and(alive, clauses.length ? or(...clauses) : eq(patients.id, '')))
    .orderBy(desc(patients.updatedAt), desc(patients.id))
    .limit(5);
}

export async function findPossibleDuplicates(
  firstName: string,
  lastName: string,
  nationalId?: string | null,
): Promise<Patient[]> {
  return possibleDuplicatesQuery(firstName, lastName, nationalId);
}

/* -------------------------------------------------------------------------- */
/*  Writing                                                                     */
/* -------------------------------------------------------------------------- */

export type PatientInput = Omit<NewPatient, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt' | 'searchText'>;

export function createPatientInTransaction(tx: DbTransaction, input: PatientInput, now = new Date()): string {
  const id = newId();
  return withClinicalHistory(tx, 'patient', id, now, () => {
    tx.insert(patients)
      .values({
        ...input,
        id,
        ...stamps(now),
        // A patient being created has no episode yet, so nothing can make them
        // admitted. Coerced rather than refused: the value can also arrive from an
        // import or an older backup, and losing the patient over it would be worse.
        status: input.status === undefined || input.status === 'admitted' ? 'outpatient' : input.status,
        phone: input.phone ? normalizePhone(input.phone) : null,
        searchText: patientSearchText(input),
      })
      .run();
    return id;
  });
}

export async function createPatient(input: PatientInput): Promise<string> {
  return db.transaction((tx) => createPatientInTransaction(tx, input));
}

export function updatePatientInTransaction(
  tx: DbTransaction,
  id: string,
  input: Partial<PatientInput>,
  now = new Date(),
): void {
  // `searchText` is derived, so it has to be rebuilt from the merged row rather
  // than from the patch alone — otherwise editing only the phone would wipe the
  // name out of the search index.
  const current = tx
    .select()
    .from(patients)
    .where(and(alive, eq(patients.id, id)))
    .get();
  if (!current) throw new Error('پروندهٔ بیمار پیدا نشد.');

  const merged = { ...current, ...input };
  // Whether they are on a ward is the episode's answer, not this form's.
  const status =
    input.status === undefined ? undefined : statusFor(activeEncounterQuery(id, tx).get() ?? null, input.status);
  withClinicalHistory(tx, 'patient', id, now, () =>
    tx
      .update(patients)
      .set({
        ...input,
        status,
        ...touch(now),
        phone: input.phone !== undefined ? normalizePhone(input.phone ?? '') || null : current.phone,
        searchText: patientSearchText(merged, patientSearchContext(id, tx)),
      })
      .where(and(alive, eq(patients.id, id)))
      .run(),
  );
}

export async function updatePatient(id: string, input: Partial<PatientInput>): Promise<void> {
  db.transaction((tx) => updatePatientInTransaction(tx, id, input));
}

export async function setPatientStarred(id: string, starred: boolean): Promise<void> {
  const now = new Date();
  db.transaction((tx) =>
    withClinicalHistory(tx, 'patient', id, now, () =>
      tx
        .update(patients)
        .set({ starred, ...touch(now) })
        .where(and(alive, eq(patients.id, id)))
        .run(),
    ),
  );
}

/**
 * Soft delete. The row and everything hanging off it stay in the database;
 * only the `deletedAt` stamp changes, so a mistaken delete during a busy shift
 * is recoverable. Pending reminders are silenced — a deleted patient must not
 * keep buzzing — and come back if the patient is restored.
 */
export async function deletePatient(id: string): Promise<void> {
  const now = new Date();
  db.transaction((tx) => {
    if (
      !tx
        .select({ id: patients.id })
        .from(patients)
        .where(and(alive, eq(patients.id, id)))
        .get()
    )
      return;
    withClinicalHistory(tx, 'patient', id, now, () => {
      tx.update(patients)
        .set(softDelete(now))
        .where(and(alive, eq(patients.id, id)))
        .run();
      auditInTransaction(tx, 'patient.deleted', { entityType: 'patient', entityId: id }, now);
    });
  });
  await cancelPatientReminders(id);
  await repairTaskReminders({ patientId: id });
}

export async function restorePatient(id: string, expected?: Patient): Promise<void> {
  const now = new Date();
  db.transaction((tx) => {
    const current = requireDeletedRecord(tx.select().from(patients).where(eq(patients.id, id)).get(), expected);
    // Revival and the current episode's authoritative status commit together.
    // Never expose an admitted patient if reconciliation itself fails.
    withClinicalHistory(tx, 'patient', id, now, () => {
      tx.update(patients)
        .set({
          deletedAt: null,
          status: statusFor(activeEncounterQuery(id, tx).get() ?? null, current.status),
          ...touch(now),
        })
        .where(and(eq(patients.id, id), isNotNull(patients.deletedAt)))
        .run();
      auditInTransaction(tx, 'patient.restored', { entityType: 'patient', entityId: id }, now);
    });
  });
  await rescheduleReminders({ patientId: id });
  await repairTaskReminders({ patientId: id });
}

/* -------------------------------------------------------------------------- */
/*  Contacts                                                                    */
/* -------------------------------------------------------------------------- */

export async function addPatientContact(
  patientId: string,
  contact: { name?: string; relation?: string; phone: string; isPrimary?: boolean; notes?: string },
): Promise<string> {
  return db.transaction((tx) => addPatientContactInTransaction(tx, patientId, contact));
}

/** Shared by manual publication and raw-draft retirement in the same transaction. */
export function addPatientContactInTransaction(
  tx: DbTransaction,
  patientId: string,
  contact: { name?: string; relation?: string; phone: string; isPrimary?: boolean; notes?: string },
): string {
  const id = newId();
  const now = new Date();
  if (
    !tx
      .select({ id: patients.id })
      .from(patients)
      .where(and(alive, eq(patients.id, patientId)))
      .get()
  )
    throw new Error('پروندهٔ بیمار پیدا نشد.');
  return withClinicalHistory(tx, 'contact', id, now, () => {
    tx.insert(patientContacts)
      .values({
        id,
        ...stamps(now),
        patientId,
        name: contact.name ?? null,
        relation: contact.relation ?? null,
        phone: normalizePhone(contact.phone),
        isPrimary: contact.isPrimary ?? false,
        notes: contact.notes ?? null,
      })
      .run();
    return id;
  });
}

export async function deletePatientContact(id: string, expected: ShownPatientContact): Promise<void> {
  const now = new Date();
  db.transaction((tx) => {
    const row = tx
      .select()
      .from(patientContacts)
      .where(and(eq(patientContacts.id, id), isNull(patientContacts.deletedAt)))
      .get();
    if (!row) throw new Error('شمارهٔ همراه در دسترس نیست؛ فهرست را دوباره بخوانید.');
    const sequence = tx
      .select({ value: clinicalHistorySequence('contact', id) })
      .from(patientContacts)
      .where(eq(patientContacts.id, id))
      .get()!.value;
    const { clinicalSequence, ...shown } = expected;
    if (id !== expected.id || sequence !== clinicalSequence || formBasis(row) !== formBasis(shown))
      throw new Error('اطلاعات همراه تغییر کرده است؛ پیش از حذف دوباره آن را مرور کنید.');
    if (
      !tx
        .select({ id: patients.id })
        .from(patients)
        .where(and(alive, eq(patients.id, row.patientId)))
        .get()
    )
      throw new Error('پروندهٔ بیمار در دسترس نیست.');
    withClinicalHistory(tx, 'contact', id, now, () => {
      tx.update(patientContacts).set(softDelete(now)).where(eq(patientContacts.id, id)).run();
      auditInTransaction(tx, 'contact.deleted', { entityType: 'patient_contact', entityId: id }, now);
    });
  });
}

/** Rebuild every patient's search index; see features/search/reindex.ts. */
export async function reindexPatients(): Promise<number> {
  let changed = 0;
  db.transaction((tx) => {
    const rows = tx.select().from(patients).all();
    for (const p of rows) {
      const next = patientSearchText(p, patientSearchContext(p.id, tx));
      if (next === p.searchText) continue;
      tx.update(patients).set({ searchText: next }).where(eq(patients.id, p.id)).run();
      changed += 1;
    }
  });
  return changed;
}
