import { and, eq, sql } from 'drizzle-orm';
import { z } from 'zod';

import { db } from '@/db/client';
import { withClinicalHistory } from '@/db/clinical-history';
import { consultations, encounters, workspaceFormDrafts, type Consultation } from '@/db/schema';
import { openFormScope } from '@/features/workspace-forms/queries';
import type { FormPort } from '@/features/workspace-forms/types';
import { formCodec, formScope } from '@/lib/form-document';
import { touch } from '@/lib/ids';

import { consultForWrite, consultSearchText, requireConsultDoctor } from './queries';

const fieldsSchema = z
  .object({
    specialty: z.string(),
    reason: z.string(),
    doctorId: z.string().nullable(),
    urgency: z.enum(['routine', 'urgent', 'emergency']),
    response: z.string(),
    followUpInstruction: z.string(),
  })
  .strict();
export type ConsultEditFields = z.infer<typeof fieldsSchema>;
function initial(row: Consultation | null): ConsultEditFields {
  return {
    specialty: row?.specialty ?? '',
    reason: row?.reason ?? '',
    doctorId: row?.doctorId ?? null,
    urgency: row?.urgency ?? 'routine',
    response: row?.response ?? '',
    followUpInstruction: row?.followUpInstruction ?? '',
  };
}
const describe = (f: ConsultEditFields) =>
  [f.specialty, f.reason, f.urgency, f.response, f.followUpInstruction].filter(Boolean).join('\n');

// Editing never sends, answers or retargets a request. The workspace compares the entire
// original row (including any parallel answer draft) again inside the publication transaction.
export function consultEditPort(patientId: string): FormPort<Consultation, ConsultEditFields> {
  const match = (id: string) => and(eq(consultations.id, id), eq(consultations.patientId, patientId));
  return {
    parentId: patientId,
    codec: formCodec('consult', fieldsSchema),
    query: (id) =>
      db
        .select({ scope: sql<string>`${formScope(id, patientId)}`, record: consultations, draft: workspaceFormDrafts })
        .from(sql`(select 1) as consult_seed`)
        .leftJoin(consultations, id === null ? sql`0` : match(id))
        .leftJoin(workspaceFormDrafts, openFormScope('consult', id, patientId))
        .limit(1),
    read: (tx, id) => tx.select().from(consultations).where(match(id)).get() ?? null,
    initial,
    describeRecord: (row) => describe(initial(row)),
    describeFields: describe,
    publish(tx, id, fields, now) {
      if (!id || !fields.reason.trim()) throw new Error('سؤال کانسالت را بنویسید.');
      const current = consultForWrite(tx, id);
      if (
        current.patientId !== patientId ||
        (current.encounterId !== null &&
          !tx
            .select({ id: encounters.id })
            .from(encounters)
            .where(and(eq(encounters.id, current.encounterId), eq(encounters.patientId, patientId)))
            .get())
      )
        throw new Error('کانسالت مربوط به این پرونده نیست.');
      if (current.doctorId !== fields.doctorId) requireConsultDoctor(tx, fields.doctorId);
      const answered = current.status === 'answered';
      if (answered && !fields.response.trim()) throw new Error('پاسخ کانسالت را بنویسید.');
      const patch = {
        reason: fields.reason.trim(),
        specialty: fields.specialty.trim() || null,
        urgency: fields.urgency,
        doctorId: fields.doctorId,
        ...(answered
          ? { response: fields.response.trim(), followUpInstruction: fields.followUpInstruction.trim() || null }
          : {}),
      };
      return withClinicalHistory(tx, 'consult', id, now, () => {
        tx.update(consultations)
          .set({ ...patch, ...touch(now), searchText: consultSearchText({ ...current, ...patch }) })
          .where(match(id))
          .run();
        return id;
      });
    },
  };
}
