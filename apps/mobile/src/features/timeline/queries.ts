import { and, asc, desc, eq, inArray, isNotNull, isNull, not, sql, type SQL } from 'drizzle-orm';
import type { AnySQLiteColumn } from 'drizzle-orm/sqlite-core';

import { db } from '@/db/client';
import {
  attachments,
  captureInbox,
  consultations,
  encounters,
  followUps,
  imagingStudies,
  labPanels,
  labValues,
  notes,
  orders,
  patients,
  tasks,
  vitals,
  type NoteType,
} from '@/db/schema';
import { labPanelHasForeignValues } from '@/features/labs/ownership-queries';

import { TIMELINE_LAB_PREVIEW_SIZE, TIMELINE_PAGE_SIZE, type TimelineCursor, type TimelineKind } from './logic';

const short = (value: SQL, size: number) =>
  sql<string | null>`CASE WHEN length(${value}) > ${size} THEN substr(${value}, 1, ${size}) || '…' ELSE ${value} END`;
const keyOf = (kind: TimelineKind, id: AnySQLiteColumn, suffix = '') =>
  sql<string>`${kind} || ':' || ${id} || ${suffix}`;
const timestamp = (value: number | null) => (value == null ? null : new Date(value));
function fields(
  kind: TimelineKind,
  id: AnySQLiteColumn,
  at: SQL,
  title: SQL,
  summary: SQL,
  {
    suffix = '',
    type = sql`NULL`,
    timeKnown = sql`1`,
    recordedAt = at,
    encounterId = sql`NULL`,
    source = sql`${kind}`,
    origin = sql`NULL`,
  }: {
    suffix?: string;
    type?: SQL;
    timeKnown?: SQL;
    recordedAt?: SQL;
    encounterId?: SQL;
    source?: SQL;
    origin?: SQL;
  } = {},
) {
  return {
    id: keyOf(kind, id, suffix),
    sourceId: sql<string>`${id}`,
    kind: sql<TimelineKind>`${kind}`,
    at: sql<Date | null>`${at}`.mapWith(timestamp),
    timeKnown: sql<number>`${timeKnown}`.mapWith((value: number) => value === 1),
    recordedAt: sql<Date | null>`${recordedAt}`.mapWith(timestamp),
    encounterId: sql<string | null>`${encounterId}`,
    source: sql<string>`${source}`,
    origin: sql<string | null>`${origin}`,
    title: short(title, 128),
    summary: short(summary, 320),
    noteType: sql<NoteType | null>`${type}`,
  };
}
function before(at: SQL, key: SQL, cursor?: TimelineCursor) {
  // Compare unix milliseconds, never a SQL parameter containing a JS Date.
  return cursor ? sql`(${at} < ${cursor.at} OR (${at} = ${cursor.at} AND ${key} > ${cursor.id}))` : undefined;
}
/** Retain separators only between present values, including intentional whitespace. */
function joined(...values: AnySQLiteColumn[]) {
  const parts = values.map((v) => sql`CASE WHEN coalesce(${v}, '') = '' THEN '' ELSE ' — ' || ${v} END`);
  return sql`substr(${sql.join(parts, sql` || `)}, 4)`;
}
const enabledWhere = (enabled: boolean) => sql`${enabled ? 1 : 0} = 1`;
const pageLimit = (enabled: boolean) => (enabled ? TIMELINE_PAGE_SIZE + 1 : 0);

// Each source reads at most page-size + 1 candidates AFTER the cursor/filter.
// Any global page can contain at most that many events from a single source.
// Clinical owners remain separate; this module is only a bounded projection.
export function timelineNotesQuery(patientId: string, enabled = true, cursor?: TimelineCursor) {
  const at = sql`${notes.noteDate}`,
    key = keyOf('note', notes.id);
  return db
    .select(
      fields(
        'note',
        notes.id,
        at,
        sql`${notes.title}`,
        sql`coalesce(nullif(${notes.body}, ''), ${joined(notes.subjective, notes.objective, notes.assessment, notes.plan)})`,
        {
          type: sql`${notes.type}`,
          recordedAt: sql`${notes.createdAt}`,
          encounterId: sql`${notes.encounterId}`,
          source: sql`'notes'`,
        },
      ),
    )
    .from(notes)
    .innerJoin(patients, eq(notes.patientId, patients.id))
    .where(
      and(
        enabledWhere(enabled),
        eq(notes.patientId, patientId),
        isNull(notes.deletedAt),
        isNull(patients.deletedAt),
        before(at, key, cursor),
      ),
    )
    .orderBy(desc(at), asc(key))
    .limit(pageLimit(enabled));
}
export function timelineLabsQuery(patientId: string, enabled = true, cursor?: TimelineCursor) {
  const at = sql`${labPanels.collectedAt}`,
    key = keyOf('lab', labPanels.id);
  return db
    .select(
      fields(
        'lab',
        labPanels.id,
        at,
        sql`${labPanels.name}`,
        sql`case when ${labPanelHasForeignValues()} then 'ارتباط بیمار در این برگه نیاز به بررسی دارد؛ نتایج نمایش داده نمی‌شود.' else ${labPanels.labName} end`,
        {
          recordedAt: sql`${labPanels.createdAt}`,
          encounterId: sql`${labPanels.encounterId}`,
          source: sql`'lab_panels'`,
          origin: sql`${labPanels.source}`,
        },
      ),
    )
    .from(labPanels)
    .innerJoin(patients, eq(labPanels.patientId, patients.id))
    .where(
      and(
        enabledWhere(enabled),
        eq(labPanels.patientId, patientId),
        isNull(labPanels.deletedAt),
        isNull(patients.deletedAt),
        before(at, key, cursor),
      ),
    )
    .orderBy(desc(at), asc(key))
    .limit(pageLimit(enabled));
}
export function timelineImagingQuery(patientId: string, enabled = true, cursor?: TimelineCursor) {
  const at = sql`${imagingStudies.studyDate}`,
    key = keyOf('imaging', imagingStudies.id);
  return db
    .select(
      fields(
        'imaging',
        imagingStudies.id,
        at,
        sql`upper(${imagingStudies.modality}) || CASE WHEN coalesce(${imagingStudies.region}, '') = '' THEN '' ELSE ' — ' || ${imagingStudies.region} END`,
        sql`coalesce(${imagingStudies.impression}, ${imagingStudies.reportText})`,
        {
          recordedAt: sql`${imagingStudies.createdAt}`,
          encounterId: sql`${imagingStudies.encounterId}`,
          source: sql`'imaging_studies'`,
        },
      ),
    )
    .from(imagingStudies)
    .innerJoin(patients, eq(imagingStudies.patientId, patients.id))
    .where(
      and(
        enabledWhere(enabled),
        eq(imagingStudies.patientId, patientId),
        isNull(imagingStudies.deletedAt),
        isNotNull(imagingStudies.studyDate),
        isNull(patients.deletedAt),
        before(at, key, cursor),
      ),
    )
    .orderBy(desc(at), asc(key))
    .limit(pageLimit(enabled));
}
export function timelineConsultsQuery(
  patientId: string,
  part: 'request' | 'response',
  enabled = true,
  cursor?: TimelineCursor,
) {
  const response = part === 'response';
  const at = response
    ? sql`${consultations.respondedAt}`
    : sql`coalesce(${consultations.requestedAt}, ${consultations.createdAt})`;
  const title = response
    ? sql`'پاسخ کانسالت'`
    : sql`case when ${consultations.requestedAt} is null then 'ثبت کانسالت' else 'درخواست کانسالت' end`;
  const suffix = `:${part}`;
  const key = keyOf('consult', consultations.id, suffix);
  return db
    .select(
      fields(
        'consult',
        consultations.id,
        at,
        sql`${title} || case when coalesce(${consultations.specialty}, '') = '' then '' else ' — ' || ${consultations.specialty} end`,
        response ? sql`${consultations.response}` : sql`${consultations.reason}`,
        {
          suffix,
          recordedAt: response ? sql`${consultations.updatedAt}` : sql`${consultations.createdAt}`,
          encounterId: sql`${consultations.encounterId}`,
          source: sql`'consultations'`,
        },
      ),
    )
    .from(consultations)
    .innerJoin(patients, eq(consultations.patientId, patients.id))
    .where(
      and(
        enabledWhere(enabled),
        eq(consultations.patientId, patientId),
        isNull(consultations.deletedAt),
        isNull(patients.deletedAt),
        response ? isNotNull(consultations.respondedAt) : undefined,
        before(at, key, cursor),
      ),
    )
    .orderBy(desc(at), asc(key))
    .limit(pageLimit(enabled));
}
export function timelineEncountersQuery(
  patientId: string,
  part: 'in' | 'out',
  enabled = true,
  cursor?: TimelineCursor,
) {
  const date = part === 'in' ? encounters.admittedAt : encounters.dischargedAt;
  const at = sql`${date}`,
    key = keyOf('encounter', encounters.id, `:${part}`);
  return db
    .select(
      fields(
        'encounter',
        encounters.id,
        at,
        sql`${part === 'in' ? 'پذیرش' : 'ترخیص'}`,
        part === 'in' ? joined(encounters.ward, encounters.chiefComplaint) : sql`${encounters.outcomeNotes}`,
        {
          suffix: `:${part}`,
          timeKnown: part === 'in' ? sql`${encounters.admittedAtHasTime}` : sql`1`,
          recordedAt: part === 'in' ? sql`${encounters.createdAt}` : sql`${encounters.updatedAt}`,
          encounterId: sql`${encounters.id}`,
          source: sql`'encounters'`,
        },
      ),
    )
    .from(encounters)
    .innerJoin(patients, eq(encounters.patientId, patients.id))
    .where(
      and(
        enabledWhere(enabled),
        eq(encounters.patientId, patientId),
        isNull(encounters.deletedAt),
        isNotNull(date),
        isNull(patients.deletedAt),
        before(at, key, cursor),
      ),
    )
    .orderBy(desc(at), asc(key))
    .limit(pageLimit(enabled));
}

/** Bedside observations: event time is when measured; recordedAt is when entered. */
export function timelineVitalsQuery(patientId: string, enabled = true, cursor?: TimelineCursor) {
  const at = sql`${vitals.measuredAt}`,
    key = keyOf('vital', vitals.id);
  const summary = sql`substr(
    case when ${vitals.systolic} is not null and ${vitals.diastolic} is not null
      then ' — ' || cast(${vitals.systolic} as text) || '/' || cast(${vitals.diastolic} as text) else '' end ||
    case when ${vitals.heartRate} is not null then ' — HR ' || cast(${vitals.heartRate} as text) else '' end ||
    case when ${vitals.respRate} is not null then ' — RR ' || cast(${vitals.respRate} as text) else '' end ||
    case when ${vitals.temperature} is not null then ' — T ' || cast(${vitals.temperature} as text) else '' end ||
    case when ${vitals.spo2} is not null then ' — SpO₂ ' || cast(${vitals.spo2} as text) || '%' else '' end ||
    case when ${vitals.bloodSugar} is not null then ' — BS ' || cast(${vitals.bloodSugar} as text) || coalesce(' ' || ${vitals.bloodSugarUnit}, '') else '' end ||
    case when ${vitals.weightKg} is not null then ' — وزن ' || cast(${vitals.weightKg} as text) || ' kg' else '' end ||
    case when ${vitals.heightCm} is not null then ' — قد ' || cast(${vitals.heightCm} as text) || ' cm' else '' end ||
    case when ${vitals.painScore} is not null then ' — درد ' || cast(${vitals.painScore} as text) || '/10' else '' end ||
    case when coalesce(${vitals.urineOutput}, '') <> '' then ' — ادرار ' || ${vitals.urineOutput} else '' end ||
    case when coalesce(${vitals.notes}, '') <> '' then ' — ' || ${vitals.notes} else '' end,
    4
  )`;
  return db
    .select(
      fields('vital', vitals.id, at, sql`'علائم حیاتی'`, summary, {
        recordedAt: sql`${vitals.createdAt}`,
        encounterId: sql`${vitals.encounterId}`,
        source: sql`'vitals'`,
      }),
    )
    .from(vitals)
    .innerJoin(patients, eq(vitals.patientId, patients.id))
    .where(
      and(
        enabledWhere(enabled),
        eq(vitals.patientId, patientId),
        isNull(vitals.deletedAt),
        isNull(patients.deletedAt),
        before(at, key, cursor),
      ),
    )
    .orderBy(desc(at), asc(key))
    .limit(pageLimit(enabled));
}

/** Orders are shown as recorded, with their current status and encounter lineage. */
export function timelineOrdersQuery(patientId: string, enabled = true, cursor?: TimelineCursor) {
  const at = sql`coalesce(${orders.startAt}, ${orders.createdAt})`,
    key = keyOf('order', orders.id);
  const summary = sql`trim(
    coalesce(nullif(${orders.dose}, ''), '') ||
    case when coalesce(${orders.route}, '') <> '' then ' — ' || ${orders.route} else '' end ||
    case when coalesce(${orders.frequency}, '') <> '' then ' — ' || ${orders.frequency} else '' end ||
    case ${orders.status} when 'active' then ' — فعال' when 'held' then ' — متوقف موقت' when 'discontinued' then ' — قطع‌شده' else ' — پایان‌یافته' end
  )`;
  return db
    .select(
      fields('order', orders.id, at, sql`${orders.name}`, summary, {
        recordedAt: sql`${orders.updatedAt}`,
        encounterId: sql`${orders.encounterId}`,
        source: sql`'orders'`,
      }),
    )
    .from(orders)
    .innerJoin(patients, eq(orders.patientId, patients.id))
    .where(
      and(
        enabledWhere(enabled),
        eq(orders.patientId, patientId),
        isNull(orders.deletedAt),
        isNull(patients.deletedAt),
        before(at, key, cursor),
      ),
    )
    .orderBy(desc(at), asc(key))
    .limit(pageLimit(enabled));
}

/** Patient tasks remain visible whether open, completed or cancelled. */
export function timelineTasksQuery(patientId: string, enabled = true, cursor?: TimelineCursor) {
  const at = sql`${tasks.createdAt}`,
    key = keyOf('task', tasks.id);
  const summary = sql`trim(
    case ${tasks.status} when 'open' then 'باز' when 'done' then 'انجام‌شده' else 'لغوشده' end ||
    case when coalesce(${tasks.notes}, '') <> '' then ' — ' || ${tasks.notes} else '' end ||
    case when coalesce(${tasks.outcome}, '') <> '' then ' — ' || ${tasks.outcome} else '' end
  )`;
  return db
    .select(
      fields('task', tasks.id, at, sql`${tasks.title}`, summary, {
        recordedAt: sql`${tasks.updatedAt}`,
        encounterId: sql`${tasks.encounterId}`,
        source: sql`'tasks'`,
      }),
    )
    .from(tasks)
    .innerJoin(patients, eq(tasks.patientId, patients.id))
    .where(
      and(
        enabledWhere(enabled),
        eq(tasks.patientId, patientId),
        isNull(tasks.deletedAt),
        isNull(patients.deletedAt),
        before(at, key, cursor),
      ),
    )
    .orderBy(desc(at), asc(key))
    .limit(pageLimit(enabled));
}

/** Follow-up result receipt/review/decision is surfaced from its recorded current stage. */
export function timelineFollowUpsQuery(patientId: string, enabled = true, cursor?: TimelineCursor) {
  const at = sql`${followUps.createdAt}`,
    key = keyOf('followup', followUps.id);
  const summary = sql`trim(
    case ${followUps.status} when 'pending' then 'باز' when 'done' then 'بسته‌شده' when 'missed' then 'انجام‌نشده' else 'لغوشده' end ||
    case ${followUps.resultStage}
      when 'received' then ' — نتیجه دریافت شد'
      when 'reviewed' then ' — نتیجه مرور شد'
      when 'actionTaken' then ' — اقدام ثبت شد'
      when 'noActionNeeded' then ' — عدم نیاز به اقدام ثبت شد'
      else '' end ||
    case when coalesce(${followUps.outcome}, '') <> '' then ' — ' || ${followUps.outcome} else '' end
  )`;
  return db
    .select(
      fields('followup', followUps.id, at, sql`${followUps.reason}`, summary, {
        recordedAt: sql`${followUps.updatedAt}`,
        encounterId: sql`${followUps.encounterId}`,
        source: sql`'follow_ups'`,
      }),
    )
    .from(followUps)
    .innerJoin(patients, eq(followUps.patientId, patients.id))
    .where(
      and(
        enabledWhere(enabled),
        eq(followUps.patientId, patientId),
        isNull(followUps.deletedAt),
        isNull(patients.deletedAt),
        before(at, key, cursor),
      ),
    )
    .orderBy(desc(at), asc(key))
    .limit(pageLimit(enabled));
}

/** Captures preserve the original capture time and remain visible after filing. */
export function timelineCapturesQuery(patientId: string, enabled = true, cursor?: TimelineCursor) {
  const at = sql`${captureInbox.capturedAt}`,
    key = keyOf('capture', captureInbox.id);
  const title = sql`case ${captureInbox.kind} when 'voice' then 'ثبت صوتی' when 'photo' then 'ثبت تصویری' else 'ثبت متنی' end`;
  const summary = sql`coalesce(${captureInbox.text}, '') || case when ${captureInbox.filedAt} is null then ' — در صندوق ثبت سریع' else ' — مرتب‌شده' end`;
  return db
    .select(
      fields('capture', captureInbox.id, at, title, summary, {
        recordedAt: sql`${captureInbox.createdAt}`,
        source: sql`'capture_inbox'`,
        origin: sql`${captureInbox.kind}`,
      }),
    )
    .from(captureInbox)
    .innerJoin(patients, eq(captureInbox.patientId, patients.id))
    .where(
      and(
        enabledWhere(enabled),
        eq(captureInbox.patientId, patientId),
        isNull(captureInbox.deletedAt),
        isNull(patients.deletedAt),
        before(at, key, cursor),
      ),
    )
    .orderBy(desc(at), asc(key))
    .limit(pageLimit(enabled));
}

/** Attachments are first-class timeline events; a missing file is never hidden. */
export function timelineMediaQuery(patientId: string, enabled = true, cursor?: TimelineCursor) {
  const at = sql`coalesce(${attachments.capturedAt}, ${attachments.createdAt})`,
    key = keyOf('media', attachments.id);
  const title = sql`case ${attachments.kind}
    when 'voice' then 'وویس'
    when 'radiology' then 'تصویربرداری'
    when 'lab_sheet' then 'برگهٔ آزمایش'
    when 'document' then 'سند'
    when 'video' then 'ویدئو'
    when 'clinical_photo' then 'عکس بالینی'
    else 'عکس' end`;
  const summary = sql`case when ${attachments.isMissing} then 'فایل در دسترس نیست' else coalesce(nullif(${attachments.transcript}, ''), nullif(${attachments.caption}, ''), nullif(${attachments.bodySite}, ''), ${attachments.mimeType}) end`;
  return db
    .select(
      fields('media', attachments.id, at, title, summary, {
        recordedAt: sql`${attachments.createdAt}`,
        encounterId: sql`case when ${attachments.entityType} = 'encounter' then ${attachments.entityId} else null end`,
        source: sql`'attachments'`,
        origin: sql`${attachments.entityType}`,
      }),
    )
    .from(attachments)
    .innerJoin(patients, eq(attachments.patientId, patients.id))
    .where(
      and(
        enabledWhere(enabled),
        eq(attachments.patientId, patientId),
        isNull(attachments.deletedAt),
        isNull(patients.deletedAt),
        before(at, key, cursor),
      ),
    )
    .orderBy(desc(at), asc(key))
    .limit(pageLimit(enabled));
}
/** Only the panels actually on this page, and at most six short values per panel. */
export function timelineLabPreviewQuery(patientId: string, panelIds: readonly string[]) {
  const ranked = db
    .select({
      panelId: labPanels.id,
      analyte: short(sql`${labValues.analyte}`, 64).as('analyte'),
      value: short(sql`${labValues.value}`, 128).as('value'),
      unit: short(sql`${labValues.unit}`, 64).as('unit'),
      valueNum: labValues.valueNum,
      flag: labValues.flag,
      // Do not parse a truncated value as if it were its complete original.
      truncated: sql<number>`CASE WHEN length(${labValues.value}) > 128 THEN 1 ELSE 0 END`.as('truncated'),
      total: sql<number>`count(*) OVER (PARTITION BY ${labPanels.id})`.as('total'),
      rank: sql<number>`row_number() OVER (PARTITION BY ${labPanels.id} ORDER BY CASE WHEN ${labValues.flag} IN ('critical_high', 'critical_low') THEN 0 WHEN ${labValues.flag} IN ('high', 'low') THEN 1 WHEN ${labValues.valueNum} IS NULL THEN 2 ELSE 3 END, ${labValues.sortOrder}, ${labValues.id})`.as(
        'rank',
      ),
    })
    .from(labPanels)
    .innerJoin(labValues, and(eq(labValues.panelId, labPanels.id), eq(labValues.patientId, labPanels.patientId)))
    .innerJoin(patients, eq(labPanels.patientId, patients.id))
    .where(
      and(
        eq(labPanels.patientId, patientId),
        inArray(labPanels.id, [...panelIds]),
        isNull(labPanels.deletedAt),
        isNull(labValues.deletedAt),
        isNull(patients.deletedAt),
        not(labPanelHasForeignValues()),
        sql`length(trim(coalesce(${labValues.value}, ''))) > 0`,
      ),
    )
    .as('timeline_values');
  return db
    .select()
    .from(ranked)
    .where(sql`${ranked.rank} <= ${TIMELINE_LAB_PREVIEW_SIZE}`)
    .orderBy(asc(ranked.panelId), asc(ranked.rank));
}
