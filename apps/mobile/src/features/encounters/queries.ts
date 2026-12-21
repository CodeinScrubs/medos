import { and, count, desc, eq, inArray, isNotNull, isNull, or, sql } from 'drizzle-orm';

import { auditInTransaction } from '@/db/audit';
import { db, type Database, type DbTransaction } from '@/db/client';
import { withClinicalHistory } from '@/db/clinical-history';
import {
  consultations,
  diagnoses,
  doctors,
  encounters,
  followUps,
  imagingStudies,
  labPanels,
  notes,
  orders,
  patients,
  places,
  shiftPatients,
  shifts,
  tasks,
  vitals,
  type Encounter,
  type PatientStatus,
} from '@/db/schema';
import { reconcileFollowUpReminder } from '@/features/followups/reminder-queries';
import { refreshPatientSearchText } from '@/features/patients/search-index';
import { reconcileTaskReminder } from '@/features/tasks/reminder-queries';
import { formBasis } from '@/lib/form-document';
import { newId, softDelete, stamps, touch } from '@/lib/ids';

import type { DischargeWorkDecision } from './form-draft';
import { precedesStart, statusAfterDischarge, statusForEncounterKind } from './logic';
import { activeEncounterIdQuery, activeEncounterQuery, encounterRecencyOrder, statusFor } from './status';

const alive = isNull(encounters.deletedAt);

/** Validation and writes share the same synchronous transaction snapshot. */
function requirePatient(reader: Pick<Database, 'select'>, patientId: string): void {
  const patient = reader
    .select({ id: patients.id })
    .from(patients)
    .where(and(eq(patients.id, patientId), isNull(patients.deletedAt)))
    .get();
  if (!patient) throw new Error('پروندهٔ بیمار در دسترس نیست.');
}

function requireEncounter(reader: Pick<Database, 'select'>, id: string): Encounter {
  const row = reader
    .select()
    .from(encounters)
    .where(and(alive, eq(encounters.id, id)))
    .get();
  if (!row) throw new Error('این نوبت در دسترس نیست.');
  requirePatient(reader, row.patientId);
  return row;
}

/** Active encounter plus the hospital and attending, for the record header. */
export function activeEncounterDetailQuery(patientId: string) {
  return db
    .select({ encounter: encounters, place: places, attending: doctors })
    .from(encounters)
    .leftJoin(places, eq(encounters.placeId, places.id))
    .leftJoin(doctors, eq(encounters.attendingId, doctors.id))
    .where(and(alive, eq(encounters.patientId, patientId), eq(encounters.isActive, true)))
    .orderBy(...encounterRecencyOrder())
    .limit(1);
}

export function encounterHistoryQuery(patientId: string) {
  return db
    .select({ encounter: encounters, place: places, attending: doctors })
    .from(encounters)
    .leftJoin(places, eq(encounters.placeId, places.id))
    .leftJoin(doctors, eq(encounters.attendingId, doctors.id))
    .where(and(alive, eq(encounters.patientId, patientId)))
    .orderBy(...encounterRecencyOrder());
}

/**
 * The encounter the record's current lists belong to: the active one, or the
 * most recent if the patient is not admitted. Null for a patient who has never
 * had an encounter, whose orders and notes stand on their own.
 */
export function currentEncounterQuery(patientId: string, reader: Pick<Database, 'select'> = db) {
  return reader
    .select()
    .from(encounters)
    .where(and(alive, eq(encounters.patientId, patientId)))
    .orderBy(desc(encounters.isActive), ...encounterRecencyOrder())
    .limit(1);
}

export function encounterQuery(id: string) {
  return db
    .select()
    .from(encounters)
    .where(and(alive, eq(encounters.id, id)))
    .limit(1);
}

/**
 * The encounter new notes, orders and labs should attach to: the active one,
 * if any. Returning null is normal — an outpatient's note belongs to no
 * admission.
 */
export function resolveActiveEncounterId(patientId: string, reader: Pick<Database, 'select'> = db): string | null {
  const row = activeEncounterIdQuery(patientId, reader).get();
  return row?.id ?? null;
}

export type EncounterInput = {
  patientId: string;
  kind: Encounter['kind'];
  placeId?: string | null;
  ward?: string | null;
  bed?: string | null;
  service?: string | null;
  attendingId?: string | null;
  chiefComplaint?: string | null;
  admittedAt?: Date | null;
  /** False when the hour was never recorded; see `admissionElapsed`. */
  admittedAtHasTime?: boolean;
};

/**
 * Open a new encounter. A patient has at most one active encounter, so any
 * other active one is closed first — without a discharge type, because it was
 * superseded rather than discharged.
 */
export async function openEncounter(input: EncounterInput): Promise<string> {
  return db.transaction((tx) => openEncounterInTransaction(tx, input, new Date()));
}

/** Synchronous so draft retirement and clinical effects can share one commit. */
export function openEncounterInTransaction(tx: DbTransaction, input: EncounterInput, now: Date): string {
  if (input.admittedAt && !Number.isFinite(input.admittedAt.getTime())) throw new Error('تاریخ بستری معتبر نیست.');
  const id = newId();
  requirePatient(tx, input.patientId);
  return withClinicalHistory(tx, 'patient', input.patientId, now, () => {
    const active = tx
      .select({ id: encounters.id })
      .from(encounters)
      .where(and(alive, eq(encounters.patientId, input.patientId), eq(encounters.isActive, true)))
      .all();
    for (const prior of active)
      withClinicalHistory(tx, 'encounter', prior.id, now, () =>
        tx
          .update(encounters)
          .set({ isActive: false, ...touch(now) })
          .where(eq(encounters.id, prior.id))
          .run(),
      );

    return withClinicalHistory(tx, 'encounter', id, now, () => {
      tx.insert(encounters)
        .values({
          id,
          ...stamps(now),
          patientId: input.patientId,
          kind: input.kind,
          placeId: input.placeId ?? null,
          ward: input.ward ?? null,
          bed: input.bed ?? null,
          service: input.service ?? null,
          attendingId: input.attendingId ?? null,
          chiefComplaint: input.chiefComplaint ?? null,
          admittedAt: input.admittedAt === undefined ? now : input.admittedAt,
          admittedAtHasTime: input.admittedAtHasTime ?? true,
          isActive: true,
        })
        .run();

      tx.update(patients)
        .set({ status: statusForEncounterKind(input.kind), ...touch(now) })
        .where(eq(patients.id, input.patientId))
        .run();

      // Seeing the patient before this admission cannot complete a new round.
      // Keep the original membership, handoff and closed shifts intact.
      tx.update(shiftPatients)
        .set({ reviewedAt: null, ...touch(now) })
        .where(
          and(
            eq(shiftPatients.patientId, input.patientId),
            isNull(shiftPatients.deletedAt),
            isNotNull(shiftPatients.reviewedAt),
            inArray(
              shiftPatients.shiftId,
              tx
                .select({ id: shifts.id })
                .from(shifts)
                .where(and(eq(shifts.isActive, true), isNull(shifts.deletedAt))),
            ),
          ),
        )
        .run();

      // Ward and bed are searchable while the patient is in them.
      refreshPatientSearchText(input.patientId, tx);
      return id;
    });
  });
}

/**
 * Edit an encounter.
 *
 * Changing the kind of the **active** episode changes what the patient is:
 * correcting an admission that was really an ER visit must move the patient
 * out of the admitted list too, or the list keeps a bed that does not exist.
 * A closed episode is history and moves nothing.
 */
export async function updateEncounter(id: string, patch: Partial<Omit<EncounterInput, 'patientId'>>): Promise<void> {
  db.transaction((tx) => updateEncounterInTransaction(tx, id, patch, new Date()));
}

export function updateEncounterInTransaction(
  tx: DbTransaction,
  id: string,
  patch: Partial<Omit<EncounterInput, 'patientId'>>,
  now: Date,
): void {
  if (patch.admittedAt && !Number.isFinite(patch.admittedAt.getTime())) throw new Error('تاریخ بستری معتبر نیست.');
  const current = requireEncounter(tx, id);
  if (
    current.dischargedAt &&
    (patch.admittedAt !== undefined || patch.admittedAtHasTime !== undefined) &&
    precedesStart(
      current.dischargedAt,
      patch.admittedAt === undefined ? current.admittedAt : patch.admittedAt,
      patch.admittedAtHasTime ?? current.admittedAtHasTime,
    )
  )
    throw new Error('زمان ترخیص نمی‌تواند پیش از پذیرش باشد.');
  withClinicalHistory(tx, 'encounter', id, now, () =>
    tx
      .update(encounters)
      .set({ ...patch, ...touch(now) })
      .where(and(alive, eq(encounters.id, id)))
      .run(),
  );

  if (current.isActive) {
    // Older/imported datasets can contain multiple active episodes. A
    // correction to one must follow the same newest episode as the header.
    const active = activeEncounterQuery(current.patientId, tx).get();
    withClinicalHistory(tx, 'patient', current.patientId, now, () =>
      tx
        .update(patients)
        .set({ status: statusFor(active ?? null, 'outpatient'), ...touch(now) })
        .where(eq(patients.id, current.patientId))
        .run(),
    );
  }

  refreshPatientSearchText(current.patientId, tx);
}

export type DischargeInput = {
  dischargedAt: Date;
  dischargeType: NonNullable<Encounter['dischargeType']>;
  outcomeNotes?: string | null;
  /** What the patient becomes afterwards: usually discharged, or still followed. */
  nextStatus: PatientStatus;
  /** Explicit disposition for every active/held order, open task, consult and follow-up in the preview. */
  workDecisions?: readonly DischargeWorkDecision[];
};

function endingOrders(patientId: string, encounterId: string) {
  return and(
    eq(orders.patientId, patientId),
    eq(orders.encounterId, encounterId),
    isNull(orders.deletedAt),
    inArray(orders.status, ['active', 'held']),
  );
}

type DischargeWorkKind = 'order' | 'task' | 'consult' | 'followup';

/** One read for the current admission and outstanding patient-level work. */
export function dischargeWorkQuery(patientId: string, encounterId: string, reader: Pick<Database, 'select'> = db) {
  return reader
    .select({
      kind: sql<DischargeWorkKind>`'order'`,
      id: orders.id,
      encounterId: orders.encounterId,
      title: orders.name,
      detail: sql<string | null>`nullif(trim(
        coalesce(${orders.dose} || ' ', '') || coalesce(${orders.route} || ' ', '') ||
        coalesce(${orders.frequency} || ' ', '') || coalesce(${orders.rate} || ' ', '') ||
        case when ${orders.isPrn} then 'PRN ' || coalesce(${orders.prnCondition}, '') else '' end
      ), '')`,
      status: sql<string>`${orders.status}`,
      dueAt: sql`null`.mapWith((milliseconds: number): Date | null => new Date(milliseconds)),
      changedAt: orders.updatedAt,
      startAt: orders.startAt,
    })
    .from(orders)
    .where(endingOrders(patientId, encounterId))
    .unionAll(
      reader
        .select({
          kind: sql<DischargeWorkKind>`'task'`,
          id: tasks.id,
          encounterId: tasks.encounterId,
          title: tasks.title,
          detail: sql<string | null>`null`,
          status: sql<string>`${tasks.status}`,
          dueAt: tasks.dueAt,
          changedAt: tasks.updatedAt,
          startAt: sql<Date | null>`null`,
        })
        .from(tasks)
        .where(
          and(
            eq(tasks.patientId, patientId),
            or(eq(tasks.encounterId, encounterId), isNull(tasks.encounterId)),
            isNull(tasks.deletedAt),
            eq(tasks.status, 'open'),
          ),
        ),
    )
    .unionAll(
      reader
        .select({
          kind: sql<DischargeWorkKind>`'consult'`,
          id: consultations.id,
          encounterId: consultations.encounterId,
          title: consultations.reason,
          detail: consultations.specialty,
          status: sql<string>`${consultations.status}`,
          dueAt: sql<Date | null>`null`,
          changedAt: consultations.updatedAt,
          startAt: sql<Date | null>`null`,
        })
        .from(consultations)
        .where(
          and(
            eq(consultations.patientId, patientId),
            or(eq(consultations.encounterId, encounterId), isNull(consultations.encounterId)),
            isNull(consultations.deletedAt),
            inArray(consultations.status, ['pending', 'requested']),
          ),
        ),
    )
    .unionAll(
      reader
        .select({
          kind: sql<DischargeWorkKind>`'followup'`,
          id: followUps.id,
          encounterId: followUps.encounterId,
          title: followUps.reason,
          detail: sql<
            string | null
          >`case when ${followUps.channel} = 'lab' then coalesce(${followUps.resultStage}, 'waiting') end`,
          status: sql<string>`${followUps.status}`,
          dueAt: followUps.dueAt,
          changedAt: followUps.updatedAt,
          startAt: sql<Date | null>`null`,
        })
        .from(followUps)
        .where(
          and(
            eq(followUps.patientId, patientId),
            or(eq(followUps.encounterId, encounterId), isNull(followUps.encounterId)),
            isNull(followUps.deletedAt),
            eq(followUps.status, 'pending'),
          ),
        ),
    );
}

export type DischargeWork = Awaited<ReturnType<typeof dischargeWorkQuery>>[number];

// A live refresh can keep the same ID while changing a deadline or result stage.
export function dischargeDecision(item: DischargeWork, action: DischargeWorkDecision['action']): DischargeWorkDecision {
  return { kind: item.kind, id: item.id, basis: formBasis(item), action };
}

export type DischargeWorkEffects = { taskIds: string[]; followUpIds: string[] };

/**
 * Resolve every outstanding item in the same transaction as discharge.
 * `keep` preserves its original episode link; `handoff` detaches it to the
 * patient-level list; `cancel` closes it explicitly; a dated task may instead
 * become a patient-level follow-up while retaining its original deadline.
 */
function applyDischargeWorkDecisions(
  tx: DbTransaction,
  patientId: string,
  encounterId: string,
  decisions: readonly DischargeWorkDecision[],
  dischargedAt: Date,
  now: Date,
  shownWork?: readonly DischargeWork[],
): DischargeWorkEffects {
  const work = dischargeWorkQuery(patientId, encounterId, tx).all();
  const current = new Map(work.map((item) => [`${item.kind}:${item.id}`, item]));
  if (shownWork) {
    const shown = new Set(shownWork.map(formBasis));
    if (shown.size !== work.length || work.some((item) => !shown.has(formBasis(item))))
      throw new Error('کارهای باز تغییر کرده‌اند. فهرست تازه را مرور کنید و دوباره ثبت کنید.');
  }
  const selected = new Map<string, DischargeWorkDecision>();
  for (const decision of decisions) {
    const key = `${decision.kind}:${decision.id}`;
    // Old saved choices for items that have since disappeared are harmless;
    // only choices for the current transactional preview can cause a write.
    const item = current.get(key);
    if (!item) continue;
    if (decision.basis !== formBasis(item))
      throw new Error('کارهای باز تغییر کرده‌اند. تصمیم این مورد را دوباره بررسی کنید.');
    if (selected.has(key)) throw new Error('برای یک کار بیش از یک تصمیم ثبت شده است.');
    selected.set(key, decision);
  }
  if (selected.size !== work.length)
    throw new Error('برای هر دستور بستری، کار باز، پیگیری و کانسالت یک تصمیم لازم است.');

  const effects: DischargeWorkEffects = { taskIds: [], followUpIds: [] };
  for (const item of work) {
    const decision = selected.get(`${item.kind}:${item.id}`)!;
    if (item.kind === 'order') {
      if (decision.action !== 'end') throw new Error('برای هر دستور بستری، پایان با ترخیص را صریحاً تأیید کنید.');
      const order = tx
        .select()
        .from(orders)
        .where(and(endingOrders(patientId, encounterId), eq(orders.id, item.id)))
        .get();
      if (!order || order.encounterId !== item.encounterId)
        throw new Error('یکی از دستورهای بستری تغییر کرده است؛ فهرست را دوباره بررسی کنید.');
      if (precedesStart(dischargedAt, order.startAt))
        throw new Error('شروع یک دستور بعد از ترخیص است. زمان دستور یا ترخیص را اصلاح کنید.');
      withClinicalHistory(tx, 'order', order.id, now, () =>
        tx
          .update(orders)
          .set({ status: 'completed', endAt: dischargedAt, ...touch(now) })
          .where(eq(orders.id, order.id))
          .run(),
      );
      auditInTransaction(
        tx,
        'order.statusChanged',
        { entityType: 'order', entityId: order.id, detail: { status: 'completed', reason: 'discharge', encounterId } },
        now,
      );
      continue;
    }
    if (decision.action === 'end') throw new Error('پایان با ترخیص فقط برای دستور بستری معتبر است.');
    if (decision.action === 'handoff' && item.encounterId === null)
      throw new Error('این مورد از قبل مستقل از بستری است؛ تحویل دوباره لازم نیست.');
    if (decision.action === 'convert' && (item.kind !== 'task' || item.dueAt === null))
      throw new Error('فقط کارِ دارای موعد می‌تواند به پیگیری تبدیل شود.');

    if (item.kind === 'task') {
      const task = tx
        .select()
        .from(tasks)
        .where(and(eq(tasks.id, item.id), eq(tasks.patientId, patientId), isNull(tasks.deletedAt)))
        .get();
      if (!task || task.status !== 'open' || task.encounterId !== item.encounterId)
        throw new Error('یکی از کارها تغییر کرده است؛ فهرست را دوباره بررسی کنید.');
      if (decision.action === 'handoff') {
        tx.update(tasks)
          .set({ encounterId: null, ...touch(now) })
          .where(eq(tasks.id, task.id))
          .run();
      } else if (decision.action === 'cancel' || decision.action === 'convert') {
        let createdFollowUpId: string | null = null;
        if (decision.action === 'convert') {
          if (!task.dueAt || !Number.isFinite(task.dueAt.getTime()) || !task.title.trim())
            throw new Error('برای تبدیل کار به پیگیری، عنوان و موعد معتبر لازم است.');
          const followUpId = newId();
          createdFollowUpId = followUpId;
          withClinicalHistory(tx, 'followup', followUpId, now, () =>
            tx
              .insert(followUps)
              .values({
                id: followUpId,
                ...stamps(now),
                patientId,
                encounterId: null,
                dueAt: task.dueAt!,
                reason: task.title,
                channel: 'other',
                status: 'pending',
                priority: task.priority,
                reminderRevision: 0,
                reminderAppliedRevision: -1,
              })
              .run(),
          );
          effects.followUpIds.push(followUpId);
        }
        tx.update(tasks)
          .set({
            status: 'cancelled',
            completedAt: now,
            reminderRevision: task.reminderRevision + 1,
            ...touch(now),
          })
          .where(eq(tasks.id, task.id))
          .run();
        effects.taskIds.push(task.id);
        auditInTransaction(
          tx,
          'encounter.workDisposition',
          {
            entityType: 'task',
            entityId: task.id,
            detail: { action: decision.action, encounterId, createdFollowUpId },
          },
          now,
        );
        continue;
      }
    } else if (item.kind === 'followup') {
      const followUp = tx
        .select()
        .from(followUps)
        .where(and(eq(followUps.id, item.id), eq(followUps.patientId, patientId), isNull(followUps.deletedAt)))
        .get();
      if (!followUp || followUp.status !== 'pending' || followUp.encounterId !== item.encounterId)
        throw new Error('یکی از پیگیری‌ها تغییر کرده است؛ فهرست را دوباره بررسی کنید.');
      if (decision.action === 'cancel') {
        withClinicalHistory(tx, 'followup', followUp.id, now, () =>
          tx
            .update(followUps)
            .set({
              status: 'cancelled',
              completedAt: now,
              reminderRevision: followUp.reminderRevision + 1,
              ...touch(now),
            })
            .where(eq(followUps.id, followUp.id))
            .run(),
        );
        effects.followUpIds.push(followUp.id);
      } else if (decision.action === 'handoff') {
        withClinicalHistory(tx, 'followup', followUp.id, now, () =>
          tx
            .update(followUps)
            .set({ encounterId: null, ...touch(now) })
            .where(eq(followUps.id, followUp.id))
            .run(),
        );
      }
    } else {
      const consult = tx
        .select()
        .from(consultations)
        .where(
          and(eq(consultations.id, item.id), eq(consultations.patientId, patientId), isNull(consultations.deletedAt)),
        )
        .get();
      if (!consult || !['pending', 'requested'].includes(consult.status) || consult.encounterId !== item.encounterId)
        throw new Error('یکی از کانسالت‌ها تغییر کرده است؛ فهرست را دوباره بررسی کنید.');
      if (decision.action === 'cancel') {
        withClinicalHistory(tx, 'consult', consult.id, now, () =>
          tx
            .update(consultations)
            .set({ status: 'cancelled', ...touch(now) })
            .where(eq(consultations.id, consult.id))
            .run(),
        );
      } else if (decision.action === 'handoff') {
        withClinicalHistory(tx, 'consult', consult.id, now, () =>
          tx
            .update(consultations)
            .set({ encounterId: null, ...touch(now) })
            .where(eq(consultations.id, consult.id))
            .run(),
        );
      }
    }
    auditInTransaction(
      tx,
      'encounter.workDisposition',
      {
        entityType: item.kind === 'followup' ? 'followUp' : item.kind,
        entityId: item.id,
        detail: { action: decision.action, encounterId },
      },
      now,
    );
  }
  return effects;
}

/** Run native reminder reconciliation only after the clinical transaction commits. */
export async function reconcileDischargeWorkEffects(effects: DischargeWorkEffects): Promise<void> {
  await Promise.all([
    ...effects.taskIds.map((id) => reconcileTaskReminder(id)),
    ...effects.followUpIds.map((id) => reconcileFollowUpReminder(id)),
  ]);
}

export async function dischargeEncounter(id: string, input: DischargeInput): Promise<void> {
  const effects = db.transaction((tx) => dischargeEncounterInTransaction(tx, id, input, new Date()));
  await reconcileDischargeWorkEffects(effects);
}

export function dischargeEncounterInTransaction(
  tx: DbTransaction,
  id: string,
  input: DischargeInput,
  now: Date,
  shownWork?: readonly DischargeWork[],
): DischargeWorkEffects {
  if (!Number.isFinite(input.dischargedAt.getTime())) throw new Error('تاریخ ترخیص معتبر نیست.');
  const current = requireEncounter(tx, id);
  if (!current.isActive) throw new Error('این نوبت دیگر فعال نیست؛ پروندهٔ فعلی را بررسی کنید.');
  const activeCount = tx
    .select({ n: count() })
    .from(encounters)
    .where(and(alive, eq(encounters.patientId, current.patientId), eq(encounters.isActive, true)))
    .get()?.n;
  if (activeCount !== 1) throw new Error('بیش از یک نوبت فعال وجود دارد؛ ابتدا نوبت‌های پرونده را بررسی کنید.');
  if (precedesStart(input.dischargedAt, current.admittedAt, current.admittedAtHasTime))
    throw new Error('زمان ترخیص نمی‌تواند پیش از پذیرش باشد.');
  const effects = applyDischargeWorkDecisions(
    tx,
    current.patientId,
    id,
    input.workDecisions ?? [],
    input.dischargedAt,
    now,
    shownWork,
  );
  withClinicalHistory(tx, 'encounter', id, now, () => {
    tx.update(encounters)
      .set({
        isActive: false,
        dischargedAt: input.dischargedAt,
        dischargeType: input.dischargeType,
        outcomeNotes: input.outcomeNotes ?? null,
        ...touch(now),
      })
      .where(and(alive, eq(encounters.id, id)))
      .run();

    withClinicalHistory(tx, 'patient', current.patientId, now, () =>
      tx
        .update(patients)
        .set({ status: statusAfterDischarge(input.dischargeType, input.nextStatus), ...touch(now) })
        .where(eq(patients.id, current.patientId))
        .run(),
    );

    // The bed they left no longer finds them.
    refreshPatientSearchText(current.patientId, tx);
    auditInTransaction(tx, 'encounter.discharged', { entityType: 'encounter', entityId: id }, now);
  });
  return effects;
}

/** The encounter has notes, orders or results filed under it; see `deleteEncounter`. */
export class EncounterNotEmptyError extends Error {
  constructor() {
    super('This episode has records filed under it and cannot be deleted');
    this.name = 'EncounterNotEmptyError';
  }
}

/**
 * How many live records are filed under an encounter.
 *
 * Deleting an episode is for one entered by mistake. One with notes, orders,
 * results or tasks under it is real, and deleting it would take them out of
 * the kardex and the episode's lists — so it is closed with a discharge, or
 * corrected with an edit, instead.
 */
export function encounterRecordCount(id: string, reader: Pick<Database, 'select'> = db): number {
  const tables = [notes, orders, vitals, labPanels, imagingStudies, diagnoses, followUps, consultations, tasks];
  return tables.reduce(
    (sum, table) =>
      sum +
      (reader
        .select({ n: count() })
        .from(table)
        .where(and(eq(table.encounterId, id), isNull(table.deletedAt)))
        .get()?.n ?? 0),
    0,
  );
}

/**
 * Delete an episode that should not be in the record.
 *
 * Only a live episode can be deleted — deleting one twice must not run the
 * status logic a second time on a patient who has moved on since. If the
 * deleted episode was the active one, the patient's status is worked out again
 * from whatever episodes remain (`statusFor`), which is the same rule the rest
 * of the app uses: no open episode means they are not on a ward.
 */
export async function deleteEncounter(id: string): Promise<void> {
  const now = new Date();

  db.transaction((tx) => {
    const current = tx
      .select()
      .from(encounters)
      .where(and(alive, eq(encounters.id, id)))
      .get();
    if (!current) return false;
    requirePatient(tx, current.patientId);
    if (encounterRecordCount(id, tx) > 0) throw new EncounterNotEmptyError();
    return withClinicalHistory(tx, 'encounter', id, now, () => {
      tx.update(encounters)
        .set({ ...softDelete(now), isActive: false })
        .where(and(alive, eq(encounters.id, id)))
        .run();

      auditInTransaction(tx, 'encounter.deleted', { entityType: 'encounter', entityId: id }, now);
      if (!current.isActive) return true;
      // Any other open episode decides; otherwise the patient is not admitted.
      const other = activeEncounterQuery(current.patientId, tx).get();
      withClinicalHistory(tx, 'patient', current.patientId, now, () =>
        tx
          .update(patients)
          .set({ status: statusFor(other ?? null, 'outpatient'), ...touch(now) })
          .where(eq(patients.id, current.patientId))
          .run(),
      );
      refreshPatientSearchText(current.patientId, tx);
      return true;
    });
  });
}
