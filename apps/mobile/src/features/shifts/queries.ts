import { and, asc, desc, eq, gte, inArray, isNotNull, isNull, or, sql } from 'drizzle-orm';

import { audit } from '@/db/audit';
import { db, type Database, type DbTransaction } from '@/db/client';
import { encounters, patients, shiftPatients, shifts, tasks, type Shift, type ShiftPatient } from '@/db/schema';
import { resolveActiveEncounterId } from '@/features/encounters/queries';
import { activeEncounterIdQuery } from '@/features/encounters/status';
import { CURRENT_STATUSES } from '@/features/patients/logic';
import { datasetGeneration, withDatasetWrite } from '@/lib/dataset-write';
import { newId, softDelete, stamps, touch } from '@/lib/ids';

/*
 * The working day.
 *
 * A shift is not a clinical fact about anybody — it is where the owner's
 * attention was for a stretch of hours, and which patients they were carrying.
 * It owns nothing: closing or deleting a shift removes the list, never the
 * people on it or anything written about them.
 *
 * Only one shift is open at a time, because "the shift I am on" has to be a
 * single answer for the Today screen to mean anything. Starting a new one
 * closes whatever was open, the way opening an admission supersedes the last.
 */

const alive = isNull(shifts.deletedAt);
const memberAlive = isNull(shiftPatients.deletedAt);

// Exclude even the hidden slots of patients discharged during this shift.
// Re-adding one of those slots would appear to succeed but change nothing.
export function shiftCandidatesQuery(shiftId: string | null) {
  return db
    .select({ patient: patients })
    .from(patients)
    .leftJoin(
      shiftPatients,
      and(eq(shiftPatients.shiftId, shiftId ?? ''), eq(shiftPatients.patientId, patients.id), memberAlive),
    )
    .where(
      and(
        shiftId ? undefined : sql`0`,
        isNull(patients.deletedAt),
        inArray(patients.status, CURRENT_STATUSES),
        isNull(shiftPatients.id),
      ),
    )
    .orderBy(desc(patients.starred), desc(patients.updatedAt), asc(patients.id));
}

export function activeShiftQuery() {
  return db
    .select()
    .from(shifts)
    .where(and(alive, eq(shifts.isActive, true)))
    .orderBy(desc(shifts.startAt), desc(shifts.id))
    .limit(1);
}

/** Present the live episode without rewriting the membership captured at intake. */
export function activeShiftWorkspaceQuery(reader: Pick<Database, 'select'> = db, memberId?: string) {
  const activeId = reader
    .select({ id: shifts.id })
    .from(shifts)
    .where(and(alive, eq(shifts.isActive, true)))
    .orderBy(desc(shifts.startAt), desc(shifts.id))
    .limit(1);
  const laterDischarge = reader
    .select({ id: encounters.id })
    .from(encounters)
    .where(
      and(
        eq(encounters.patientId, patients.id),
        isNull(encounters.deletedAt),
        isNotNull(encounters.dischargedAt),
        gte(encounters.createdAt, shiftPatients.createdAt),
      ),
    )
    .orderBy(desc(encounters.createdAt), desc(encounters.dischargedAt), asc(encounters.id))
    .limit(1);
  // An active episode wins over historical or manually entered status.
  const discharged = sql<boolean>`coalesce(${encounters.isActive}, 0) = 0 and
    (${encounters.dischargedAt} is not null or coalesce(${patients.status} in ('discharged','archived','deceased'), 0))`.mapWith(
    Boolean,
  );
  const nextTask = reader
    .select({ id: tasks.id })
    .from(tasks)
    .where(
      and(
        isNull(tasks.deletedAt),
        eq(tasks.status, 'open'),
        eq(tasks.patientId, patients.id),
        or(discharged, isNull(tasks.encounterId), eq(tasks.encounterId, encounters.id)),
        or(discharged, isNull(tasks.shiftId), eq(tasks.shiftId, shifts.id)),
      ),
    )
    .orderBy(
      asc(sql`CASE ${tasks.priority} WHEN 'high' THEN 0 WHEN 'normal' THEN 1 ELSE 2 END`),
      asc(sql`CASE WHEN ${tasks.dueAt} IS NULL THEN 1 ELSE 0 END`),
      asc(tasks.dueAt),
      desc(tasks.createdAt),
      desc(tasks.id),
    )
    .limit(1);
  return (
    reader
      .select({
        shift: shifts,
        member: shiftPatients,
        patient: patients,
        encounter: encounters,
        nextTask: tasks,
        discharged,
      })
      .from(shifts)
      .leftJoin(shiftPatients, and(eq(shiftPatients.shiftId, shifts.id), memberAlive))
      .leftJoin(patients, and(eq(shiftPatients.patientId, patients.id), isNull(patients.deletedAt)))
      .leftJoin(
        encounters,
        and(
          eq(
            encounters.id,
            sql`coalesce((${activeEncounterIdQuery(patients.id, reader)}), (${laterDischarge}), ${shiftPatients.encounterId})`,
          ),
          eq(encounters.patientId, patients.id),
          isNull(encounters.deletedAt),
        ),
      )
      // Keep a real join: useLive must observe task changes, not only the subquery.
      .leftJoin(tasks, eq(tasks.id, nextTask))
      .where(and(eq(shifts.id, activeId), memberId === undefined ? undefined : eq(shiftPatients.id, memberId)))
      .orderBy(asc(shiftPatients.sortOrder), asc(shiftPatients.createdAt), asc(shiftPatients.id))
  );
}

export type ActiveShiftWorkspaceRow = Awaited<ReturnType<typeof activeShiftWorkspaceQuery>>[number];

/** Persist the full visible round order, rejecting a list that changed since it was shown. */
export async function reorderShiftPatients(
  shiftId: string,
  orderedIds: string[],
  expectedIds: string[],
  generation = datasetGeneration(),
): Promise<void> {
  await withDatasetWrite(generation, async () =>
    db.transaction((tx) => {
      if (
        !tx
          .select({ id: shifts.id })
          .from(shifts)
          .where(and(alive, eq(shifts.id, shiftId), eq(shifts.isActive, true)))
          .get()
      )
        throw new Error('این شیفت دیگر باز نیست.');
      const members = activeShiftWorkspaceQuery(tx)
        .all()
        .filter((row) => row.shift.id === shiftId && row.member && row.patient);
      const active = members.filter(({ discharged }) => !discharged);
      const current = active.map(({ member }) => member!.id);
      if (
        JSON.stringify(current) !== JSON.stringify(expectedIds) ||
        orderedIds.length !== current.length ||
        new Set(orderedIds).size !== current.length ||
        orderedIds.some((id) => !current.includes(id))
      )
        throw new Error('لیست شیفت تغییر کرده است؛ ترتیب تازه را بررسی کنید.');
      const now = new Date();
      let nextActive = 0;
      members.forEach(({ member, discharged }, sortOrder) => {
        const id = discharged ? member!.id : orderedIds[nextActive++]!;
        tx.update(shiftPatients)
          .set({ sortOrder, ...touch(now) })
          .where(and(eq(shiftPatients.id, id), eq(shiftPatients.shiftId, shiftId), memberAlive))
          .run();
      });
    }),
  );
}

export function shiftsQuery(limit = 30) {
  return db.select().from(shifts).where(alive).orderBy(desc(shifts.startAt), desc(shifts.id)).limit(limit);
}

export function shiftQuery(id: string) {
  return db
    .select()
    .from(shifts)
    .where(and(alive, eq(shifts.id, id)))
    .limit(1);
}

/** The patients carried on one shift, in round order, with where they are. */
export function shiftPatientsQuery(shiftId: string) {
  return db
    .select({ member: shiftPatients, patient: patients, encounter: encounters })
    .from(shiftPatients)
    .innerJoin(patients, eq(shiftPatients.patientId, patients.id))
    .leftJoin(
      encounters,
      and(
        eq(shiftPatients.encounterId, encounters.id),
        eq(encounters.patientId, shiftPatients.patientId),
        isNull(encounters.deletedAt),
      ),
    )
    .where(and(memberAlive, isNull(patients.deletedAt), eq(shiftPatients.shiftId, shiftId)))
    .orderBy(asc(shiftPatients.sortOrder), asc(shiftPatients.createdAt));
}

/** Removed memberships still carry handoff notes; history reads them without reviving them. */
export function shiftHistoryPatientsQuery(shiftId: string) {
  return db
    .select({ member: shiftPatients, patient: patients })
    .from(shiftPatients)
    .innerJoin(shifts, and(eq(shiftPatients.shiftId, shifts.id), alive))
    .leftJoin(patients, and(eq(shiftPatients.patientId, patients.id), isNull(patients.deletedAt)))
    .where(eq(shiftPatients.shiftId, shiftId))
    .orderBy(asc(shiftPatients.sortOrder), asc(shiftPatients.createdAt), asc(shiftPatients.id));
}

export type ShiftInput = {
  placeId?: string | null;
  ward?: string | null;
  supervisorId?: string | null;
  startAt?: Date;
  notes?: string | null;
};

/** Start a shift, closing whichever one was still open. */
export async function startShift(input: ShiftInput = {}): Promise<string> {
  const id = newId();
  const now = new Date();

  db.transaction((tx) => {
    tx.update(shifts)
      .set({ isActive: false, endAt: now, ...touch(now) })
      .where(and(alive, eq(shifts.isActive, true)))
      .run();
    tx.insert(shifts)
      .values({
        id,
        ...stamps(now),
        placeId: input.placeId ?? null,
        ward: input.ward?.trim() || null,
        supervisorId: input.supervisorId ?? null,
        startAt: input.startAt ?? now,
        endAt: null,
        isActive: true,
        notes: input.notes?.trim() || null,
      })
      .run();
  });
  return id;
}

export async function updateShift(id: string, patch: ShiftInput): Promise<void> {
  await db
    .update(shifts)
    .set({
      ...patch,
      ward: patch.ward === undefined ? undefined : patch.ward?.trim() || null,
      notes: patch.notes === undefined ? undefined : patch.notes?.trim() || null,
      ...touch(),
    })
    .where(and(alive, eq(shifts.id, id)));
}

/** Close a shift. It stays in the list; it is simply over. */
export async function endShift(id: string, endAt: Date = new Date()): Promise<void> {
  const result = await db
    .update(shifts)
    .set({ isActive: false, endAt, ...touch() })
    .where(and(alive, eq(shifts.isActive, true), eq(shifts.id, id)))
    .returning({ id: shifts.id });
  if (result.length === 0) throw new Error('این شیفت دیگر باز نیست.');
}

export async function deleteShift(id: string): Promise<void> {
  const now = new Date();
  db.transaction((tx) => {
    // The membership rows go; the patients and their records do not.
    tx.update(shiftPatients)
      .set(softDelete(now))
      .where(and(memberAlive, eq(shiftPatients.shiftId, id)))
      .run();
    tx.update(shifts)
      .set(softDelete(now))
      .where(and(alive, eq(shifts.id, id)))
      .run();
  });
}

/**
 * Put a patient on a shift.
 *
 * Idempotent: adding someone who is already on it returns the row they are
 * already on rather than listing them twice. The episode is resolved once, at
 * the moment they are added, so a later admission does not rewrite tonight.
 */
export async function addPatientToShift(
  shiftId: string,
  patientId: string,
  options: { encounterId?: string | null; shiftSummary?: string | null } = {},
): Promise<string> {
  return db.transaction((tx) => addPatientToShiftInTransaction(tx, shiftId, patientId, options));
}

/** A new chart, its shift slot and draft retirement must succeed together. */
export function addPatientToShiftInTransaction(
  tx: DbTransaction,
  shiftId: string,
  patientId: string,
  options: { encounterId?: string | null; shiftSummary?: string | null } = {},
): string {
  const shift = tx
    .select({ id: shifts.id })
    .from(shifts)
    .where(and(alive, eq(shifts.isActive, true), eq(shifts.id, shiftId)))
    .get();
  const patient = tx
    .select({ id: patients.id })
    .from(patients)
    .where(and(isNull(patients.deletedAt), inArray(patients.status, CURRENT_STATUSES), eq(patients.id, patientId)))
    .get();
  if (!shift || !patient) throw new Error('بیمار یا شیفت در دسترس نیست.');

  const existing = tx
    .select()
    .from(shiftPatients)
    .where(and(memberAlive, eq(shiftPatients.shiftId, shiftId), eq(shiftPatients.patientId, patientId)))
    .orderBy(asc(shiftPatients.createdAt), asc(shiftPatients.id))
    .get();
  if (existing) return existing.id;

  const last = tx
    .select({ sortOrder: shiftPatients.sortOrder })
    .from(shiftPatients)
    .where(and(memberAlive, eq(shiftPatients.shiftId, shiftId)))
    .orderBy(desc(shiftPatients.sortOrder))
    .get();

  const encounterId = options.encounterId !== undefined ? options.encounterId : resolveActiveEncounterId(patientId, tx);
  if (encounterId != null) {
    const encounter = tx
      .select({ id: encounters.id })
      .from(encounters)
      .where(and(eq(encounters.id, encounterId), eq(encounters.patientId, patientId), isNull(encounters.deletedAt)))
      .get();
    if (!encounter) throw new Error('این نوبت مراجعه متعلق به بیمار نیست یا حذف شده است.');
  }

  const id = newId();
  tx.insert(shiftPatients)
    .values({
      id,
      ...stamps(),
      shiftId,
      patientId,
      encounterId,
      sortOrder: (last?.sortOrder ?? 0) + 1,
      shiftSummary: options.shiftSummary?.trim() || null,
      handoffNote: null,
      reviewedAt: null,
    })
    .run();
  return id;
}

/** Read the episode with each candidate so the displayed count has a clinical basis. */
export function admittedForShiftQuery(reader: Pick<Database, 'select'> = db) {
  return reader
    .select({ patientId: patients.id, encounterId: encounters.id })
    .from(patients)
    .innerJoin(encounters, eq(encounters.id, activeEncounterIdQuery(patients.id, reader)))
    .where(
      and(
        isNull(patients.deletedAt),
        eq(patients.status, 'admitted'),
        inArray(encounters.kind, ['admission', 'emergency']),
      ),
    )
    .orderBy(desc(patients.starred), desc(patients.updatedAt), asc(patients.id));
}

type AdmittedForShift = Awaited<ReturnType<typeof admittedForShiftQuery>>[number];

/** Compare and add the entire displayed census in one SQLite transaction. */
export async function addAdmittedPatientsToShift(
  shiftId: string,
  shown: readonly AdmittedForShift[],
  generation = datasetGeneration(),
): Promise<string[]> {
  if (!shown.length) return [];
  const shownIds = new Set(shown.map(({ patientId }) => patientId));
  if (shownIds.size !== shown.length) throw new Error('فهرست بیماران معتبر نیست؛ هیچ بیماری اضافه نشد.');

  return withDatasetWrite(generation, async () =>
    db.transaction((tx) => {
      const shift = tx
        .select({ id: shifts.id })
        .from(shifts)
        .where(and(alive, eq(shifts.isActive, true), eq(shifts.id, shiftId)))
        .get();
      if (!shift) throw new Error('این شیفت دیگر باز نیست؛ هیچ بیماری اضافه نشد.');

      const existing = tx
        .select({ id: shiftPatients.id, patientId: shiftPatients.patientId })
        .from(shiftPatients)
        .where(and(memberAlive, eq(shiftPatients.shiftId, shiftId)))
        .orderBy(desc(shiftPatients.createdAt), desc(shiftPatients.id))
        .all();
      // For imported duplicates, retain the same earliest member as single add.
      const existingByPatient = new Map(existing.map(({ patientId, id }) => [patientId, id]));
      const current = admittedForShiftQuery(tx).all();
      const encountersByPatient = new Map(current.map(({ patientId, encounterId }) => [patientId, encounterId]));
      if (
        shown.some(({ patientId, encounterId }) => encountersByPatient.get(patientId) !== encounterId) ||
        current.some(({ patientId }) => !existingByPatient.has(patientId) && !shownIds.has(patientId))
      )
        throw new Error('فهرست بستری‌ها تغییر کرده است؛ فهرست را بررسی کنید و دوباره بزنید.');

      const last = tx
        .select({ sortOrder: shiftPatients.sortOrder })
        .from(shiftPatients)
        .where(and(memberAlive, eq(shiftPatients.shiftId, shiftId)))
        .orderBy(desc(shiftPatients.sortOrder))
        .get();
      let sortOrder = (last?.sortOrder ?? 0) + 1;
      const now = new Date();
      const result: string[] = [];

      for (const { patientId, encounterId } of shown) {
        const prior = existingByPatient.get(patientId);
        if (prior !== undefined) {
          result.push(prior);
          continue;
        }
        const id = newId();
        tx.insert(shiftPatients)
          .values({
            id,
            ...stamps(now),
            shiftId,
            patientId,
            encounterId,
            sortOrder,
            shiftSummary: null,
            handoffNote: null,
            reviewedAt: null,
          })
          .run();
        sortOrder += 1;
        result.push(id);
      }
      return result;
    }),
  );
}

export async function removePatientFromShift(memberId: string): Promise<void> {
  await db
    .update(shiftPatients)
    .set(softDelete())
    .where(and(memberAlive, eq(shiftPatients.id, memberId)));
}

/** Mark a patient seen on this shift, or un-mark them. */
export async function setShiftPatientReviewed(
  memberId: string,
  reviewed: boolean,
  shownEncounterId?: string | null,
): Promise<void> {
  db.transaction((tx) => {
    const row = activeShiftWorkspaceQuery(tx, memberId).get();
    if (
      !row?.patient ||
      row.discharged ||
      (shownEncounterId !== undefined && (row.encounter?.id ?? null) !== shownEncounterId)
    )
      throw new Error('بیمار یا شیفت تغییر کرده است؛ دیده‌شدن ثبت نشد.');
    const now = new Date();
    tx.update(shiftPatients)
      .set({ reviewedAt: reviewed ? now : null, ...touch(now) })
      .where(eq(shiftPatients.id, memberId))
      .run();
  });
}

export async function updateShiftPatient(
  memberId: string,
  patch: { shiftSummary?: string | null; handoffNote?: string | null; sortOrder?: number },
): Promise<void> {
  const result = await db
    .update(shiftPatients)
    .set({
      ...patch,
      shiftSummary: patch.shiftSummary === undefined ? undefined : patch.shiftSummary?.trim() || null,
      handoffNote: patch.handoffNote === undefined ? undefined : patch.handoffNote?.trim() || null,
      ...touch(),
    })
    .where(and(memberAlive, eq(shiftPatients.id, memberId)))
    .returning({ id: shiftPatients.id });
  if (result.length === 0) throw new Error('این بیمار دیگر روی شیفت نیست؛ نوشته ذخیره نشد.');
}

/**
 * A field mounted before removal still owns its last text. Save it on that
 * original membership, even if archived; never revive or retarget it. The
 * strict update API above still rejects edits of a removed member. This API
 * accepts text only and verifies the identity captured when the field mounted.
 */
export async function saveShiftPatientText(
  target: Pick<ShiftPatient, 'id' | 'shiftId' | 'patientId'>,
  patch: { shiftSummary?: string | null; handoffNote?: string | null },
): Promise<void> {
  const recovered = db.transaction((tx) => {
    const row = tx.select().from(shiftPatients).where(eq(shiftPatients.id, target.id)).get();
    if (!row || row.shiftId !== target.shiftId || row.patientId !== target.patientId) {
      throw new Error('بیمار این نوشته تغییر کرده است؛ نوشته روی صفحه نگه داشته شد.');
    }
    tx.update(shiftPatients)
      .set({
        shiftSummary: patch.shiftSummary === undefined ? undefined : patch.shiftSummary || null,
        handoffNote: patch.handoffNote === undefined ? undefined : patch.handoffNote || null,
        ...touch(),
      })
      .where(eq(shiftPatients.id, target.id))
      .run();
    return row.deletedAt !== null;
  });
  if (recovered) await audit('shift.textRecovered', { entityType: 'shift_patient', entityId: target.id });
}

/** How far through the round this shift is. */
export function shiftProgress(members: { member: { reviewedAt: Date | null } }[]): { seen: number; total: number } {
  return { seen: members.filter((m) => m.member.reviewedAt != null).length, total: members.length };
}

export type ShiftWithProgress = { shift: Shift; seen: number; total: number };
