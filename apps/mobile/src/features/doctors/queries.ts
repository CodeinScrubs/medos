import { and, asc, desc, eq, isNull, or, sql, type SQL } from 'drizzle-orm';

import { audit } from '@/db/audit';
import { db, type DbTransaction } from '@/db/client';
import { attachments, doctors, occasions, specialties, type Doctor, type NewDoctor } from '@/db/schema';
import { matchesSearch } from '@/db/search';
import { newId, softDelete, stamps, touch } from '@/lib/ids';
import { normalizePhone } from '@/lib/persian';

import { checkedEditPatch, DoctorFormConflict } from './edit-basis';
import { doctorDisplayName, doctorSearchText, parseDoctorName } from './logic';
import { repairOccasionReminders } from './occasion-reminder-queries';

const alive = isNull(doctors.deletedAt);

export type DoctorFilter = {
  search?: string;
  specialtyId?: string | null;
  relationship?: Doctor['relationship'] | null;
  starredOnly?: boolean;
};

// Batch the directory thumbnails. The latest live photo wins, with a stable tie-break.
export function doctorPortraitsQuery(id?: string) {
  return db
    .select()
    .from(attachments)
    .where(
      and(
        eq(attachments.entityType, 'doctor'),
        eq(attachments.kind, 'photo'),
        isNull(attachments.deletedAt),
        isNull(attachments.patientId),
        id === undefined ? undefined : eq(attachments.entityId, id),
      ),
    )
    .orderBy(desc(attachments.createdAt), desc(attachments.id));
}

export function doctorsQuery(filter: DoctorFilter = {}) {
  const clauses: (SQL | undefined)[] = [alive];
  if (filter.specialtyId) {
    // Match either column: filtering by "کودکان" finds everyone whose specialty
    // is paediatrics, and filtering by "عفونی کودکان" finds those filed under
    // that subspecialty.
    clauses.push(or(eq(doctors.specialtyId, filter.specialtyId), eq(doctors.subspecialtyId, filter.specialtyId)));
  }
  if (filter.relationship) clauses.push(eq(doctors.relationship, filter.relationship));
  if (filter.starredOnly) clauses.push(eq(doctors.starred, true));
  clauses.push(...matchesSearch(doctors.searchText, filter.search));
  return db
    .select()
    .from(doctors)
    .where(and(...clauses))
    .orderBy(desc(doctors.starred), asc(doctors.lastName));
}

export function doctorQuery(id: string) {
  return db
    .select()
    .from(doctors)
    .where(and(alive, eq(doctors.id, id)))
    .limit(1);
}

export function specialtiesQuery() {
  return db.select().from(specialties).where(isNull(specialties.deletedAt)).orderBy(asc(specialties.sortOrder));
}

export type DoctorInput = Omit<NewDoctor, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt' | 'searchText'>;

/** Every name a doctor's specialty and subspecialty go by, for the search index. */
function specialtyWords(d: Partial<DoctorInput>, reader: Pick<typeof db, 'select'> = db): string[] {
  const ids = [d.specialtyId, d.subspecialtyId].filter((id): id is string => Boolean(id));
  if (ids.length === 0) return [];
  const specs = reader
    .select()
    .from(specialties)
    .where(or(...ids.map((id) => eq(specialties.id, id))))
    .all();
  return specs.flatMap((s) => [s.nameFa, s.nameEn ?? '', ...(s.aliases ?? [])]);
}

export function createDoctorInTransaction(tx: DbTransaction, input: DoctorInput): string {
  const id = newId();
  tx.insert(doctors)
    .values({
      ...input,
      id,
      ...stamps(),
      phone: input.phone ? normalizePhone(input.phone) : null,
      searchText: doctorSearchText(input, specialtyWords(input, tx)),
    })
    .run();
  return id;
}
export async function createDoctor(input: DoctorInput): Promise<string> {
  return db.transaction((tx) => createDoctorInTransaction(tx, input));
}

export function updateDoctorInTransaction(
  tx: DbTransaction,
  id: string,
  input: Partial<DoctorInput>,
  basis?: Pick<Doctor, 'id'> & Partial<Doctor>,
): boolean {
  const current = tx
    .select()
    .from(doctors)
    .where(and(alive, eq(doctors.id, id)))
    .get();
  if (!current) throw new Error('پزشک پیدا نشد یا حذف شده است.');
  if (basis && basis.id !== id) throw new DoctorFormConflict();
  const normalized = {
    ...input,
    ...(input.phone !== undefined ? { phone: normalizePhone(input.phone ?? '') || null } : {}),
  };
  const patch = basis
    ? checkedEditPatch(current, { ...current, ...basis }, normalized, [
        ['specialtyId', 'subspecialtyId', 'specialtyText'],
      ])
    : normalized;
  if (Object.keys(patch).length === 0) return false;
  const merged = { ...current, ...patch };
  tx.update(doctors)
    .set({
      ...patch,
      ...touch(),
      searchText: doctorSearchText(merged, specialtyWords(merged, tx)),
    })
    .where(and(alive, eq(doctors.id, id)))
    .run();
  const nameChanged = doctorDisplayName(current) !== doctorDisplayName(merged);
  if (nameChanged)
    tx.update(occasions)
      .set({ reminderRevision: sql`${occasions.reminderRevision} + 1` })
      .where(and(isNull(occasions.deletedAt), eq(occasions.doctorId, id)))
      .run();
  return nameChanged;
}
export async function updateDoctor(id: string, input: Partial<DoctorInput>, basis?: Doctor): Promise<void> {
  const renamed = db.transaction((tx) => updateDoctorInTransaction(tx, id, input, basis));
  if (renamed) await repairOccasionReminders({ doctorId: id });
}

export async function setDoctorStarred(id: string, starred: boolean): Promise<void> {
  await db
    .update(doctors)
    .set({ starred, ...touch() })
    .where(eq(doctors.id, id));
}

/**
 * Remove a doctor from the directory, with everything that hangs off them.
 *
 * The database part is one transaction: the doctor and their occasions go
 * together or not at all, so there is no state where the occasions are gone
 * and the doctor is still listed. Cancelling the alarms is the operating
 * system's business and happens afterwards — it cannot be rolled back with a
 * database, and an alarm left behind is repaired by the upkeep pass rather
 * than by holding the transaction open across it.
 */
export async function deleteDoctor(id: string): Promise<void> {
  const now = new Date();

  db.transaction((tx) => {
    tx.update(occasions)
      .set({ ...softDelete(now), reminderRevision: sql`${occasions.reminderRevision} + 1` })
      .where(and(isNull(occasions.deletedAt), eq(occasions.doctorId, id)))
      .run();
    tx.update(doctors)
      .set(softDelete(now))
      .where(and(alive, eq(doctors.id, id)))
      .run();
  });

  await audit('doctor.deleted', { entityType: 'doctor', entityId: id });
  await repairOccasionReminders({ doctorId: id });
}

/**
 * Turn "دکتر علی احمدی" typed into a picker into a minimal doctor record that
 * can be completed later from the doctors tab.
 */
export async function quickCreateDoctor(text: string): Promise<{ id: string; label: string }> {
  const parsed = parseDoctorName(text);
  const title = parsed.title ?? 'دکتر';
  const lastName = parsed.lastName || text.trim();
  const id = await createDoctor({ title, firstName: parsed.firstName, lastName, relationship: 'attending' });
  return { id, label: doctorDisplayName({ title, firstName: parsed.firstName, lastName }) };
}

/** Rebuild every doctor's search index; see features/search/reindex.ts. */
export async function reindexDoctors(): Promise<number> {
  let changed = 0;
  db.transaction((tx) => {
    const specs = tx.select().from(specialties).all();
    const wordsById = new Map(specs.map((s) => [s.id, [s.nameFa, s.nameEn ?? '', ...(s.aliases ?? [])]]));
    const rows = tx.select().from(doctors).all();
    for (const d of rows) {
      const words = [d.specialtyId, d.subspecialtyId].flatMap((id) => (id ? (wordsById.get(id) ?? []) : []));
      const next = doctorSearchText(d, words);
      if (next === d.searchText) continue;
      tx.update(doctors).set({ searchText: next }).where(eq(doctors.id, d.id)).run();
      changed += 1;
    }
  });
  return changed;
}
