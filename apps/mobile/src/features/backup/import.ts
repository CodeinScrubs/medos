/**
 * Copying a restored database into the live one.
 *
 * Written against a minimal synchronous SQL interface rather than expo-sqlite
 * directly, so the exact logic that runs on the phone is also exercised by the
 * test suite against a real SQLite.
 */

import type { SqlConnection } from '@/db/write-admission';

export type { SqlConnection };

/**
 * Tables that describe this phone rather than the clinical record, and so are
 * never overwritten by a restore:
 *
 * - `__drizzle_migrations`: the live schema's own history.
 * - `backup_runs`: this phone's backup log. The snapshot inside a backup holds
 *   its own run still marked "running", which would otherwise reappear here
 *   as a phantom failure.
 */
export const DEVICE_LOCAL_TABLES: ReadonlySet<string> = new Set(['__drizzle_migrations', 'backup_runs']);

/**
 * Rows inside shared tables that describe this phone, as SQL conditions. The
 * backup configuration — the folder grant, the schedule, the time of the last
 * success — belongs to the phone doing the restoring; the folder grant of the
 * phone that made the backup would not even work here.
 */
export const DEVICE_LOCAL_ROWS: Readonly<Record<string, string>> = {
  settings: "key LIKE 'backup.%'",
};

/**
 * Rows that are wiped from the live database and **not** taken from the backup.
 *
 * `restore.*` settings describe an operation happening on this phone right
 * now: which files a restore set aside, and how many it could not put back.
 * They are cleared by the import — that is what makes the in-flight marker
 * trustworthy — but they must not be replaced by whatever the backup's own
 * snapshot happened to contain. A backup taken while an older restore was
 * unresolved would otherwise reintroduce its marker, and the next launch would
 * put files back over the dataset that has just been restored.
 */
export const SOURCE_SKIPPED_ROWS: Readonly<Record<string, string>> = {
  settings: "key LIKE 'restore.%'",
};

/**
 * Append-only history, merged rather than replaced: what happened on this
 * phone before the restore stays on record next to what the backup brings.
 */
export const MERGED_TABLES: ReadonlySet<string> = new Set(['audit_log']);

const quoteIdent = (name: string) => `"${name.replace(/"/g, '""')}"`;

// These tables/columns existed in 0000_init. Later optional tables may be
// absent, but a different/invalid SQLite file must never mean "empty chart".
const ORIGINAL_CORE: Readonly<Record<string, readonly string[]>> = {
  patients: ['id', 'first_name', 'last_name', 'created_at', 'updated_at', 'deleted_at'],
  notes: ['id', 'patient_id', 'note_date'],
  attachments: ['id', 'relative_path'],
  settings: ['key', 'value'],
};

function sharedSchema(conn: SqlConnection, schema: string): Map<string, string[]> {
  const db = quoteIdent(schema);
  const tables = conn.getAllSync<{ name: string }>(
    `SELECT name FROM ${db}.sqlite_master WHERE type = 'table' AND name NOT GLOB 'sqlite_*'`,
  );
  return new Map(
    tables
      .filter(({ name }) => !DEVICE_LOCAL_TABLES.has(name))
      .map(({ name }) => [
        name,
        conn.getAllSync<{ name: string }>(`PRAGMA ${db}.table_info(${quoteIdent(name)})`).map((column) => column.name),
      ]),
  );
}

function restoreSchema(conn: SqlConnection, source: string) {
  const live = sharedSchema(conn, 'main');
  const incoming = sharedSchema(conn, source);
  for (const [table, required] of Object.entries(ORIGINAL_CORE)) {
    if (required.some((column) => !incoming.get(table)?.includes(column)))
      throw new Error('دیتابیس این بکاپ ساختار اولیهٔ MedOS را ندارد؛ اطلاعات فعلی جایگزین نشد.');
  }
  // A preview built from an older branch can have fewer migrations but more
  // data fields. Only a subset of the live schema can be restored without loss.
  for (const [table, columns] of incoming) {
    const target = live.get(table);
    if (!target || columns.some((column) => !target.includes(column)))
      throw new Error('ساختار این بکاپ با نسخهٔ نصب‌شده سازگار نیست؛ اطلاعات فعلی جایگزین نشد.');
  }
  return { live, incoming };
}

/** Inspect the authenticated snapshot before taking a live snapshot or moving media. */
export function validateRestoreSchema(conn: SqlConnection): void {
  restoreSchema(conn, 'restore_src');
}

/**
 * Replace every clinical table in `main` with the contents of the same table
 * in the attached `source` schema, in one transaction.
 *
 * Only columns present on both sides are copied. That keeps a backup made by
 * an older build restorable after later migrations added columns — which, per
 * the project rules, are always nullable or defaulted. A table missing from
 * the backup ends up empty, which is what "restore this backup" means.
 *
 * Foreign keys are not enforced statement by statement during the copy (the
 * tables are briefly inconsistent while they are emptied and refilled), so the
 * whole result is checked before the transaction commits: a backup with a row
 * pointing at something that is not there rolls back instead of landing as a
 * broken record.
 * The caller must disable `foreign_keys` before the transaction and restore it
 * afterwards (see engine.importDatabase); SQLite ignores that pragma inside a transaction.
 *
 * Throws, leaving `main` untouched, if any table cannot be copied.
 */
export function importTables(conn: SqlConnection, source = 'restore_src'): { tables: number; rows: number } {
  const src = quoteIdent(source);
  const { live, incoming } = restoreSchema(conn, source);

  let tables = 0;
  let rows = 0;

  conn.withTransactionSync(() => {
    for (const table of live.keys()) {
      const t = quoteIdent(table);
      const localRows = DEVICE_LOCAL_ROWS[table];
      const onlyShared = localRows ? ` WHERE NOT (${localRows})` : '';
      // Skipped rows are deleted like any other, and simply not brought back.
      const skipped = SOURCE_SKIPPED_ROWS[table];
      const fromSource = [localRows ? `NOT (${localRows})` : null, skipped ? `NOT (${skipped})` : null].filter(Boolean);
      const sourceWhere = fromSource.length > 0 ? ` WHERE ${fromSource.join(' AND ')}` : '';
      const merge = MERGED_TABLES.has(table);

      if (!merge) conn.execSync(`DELETE FROM main.${t}${onlyShared}`);
      const cols = incoming.get(table)?.map(quoteIdent).join(', ');
      if (!cols) continue;

      conn.execSync(
        `INSERT ${merge ? 'OR IGNORE ' : ''}INTO main.${t} (${cols}) SELECT ${cols} FROM ${src}.${t}${sourceWhere}`,
      );
      rows += conn.getFirstSync<{ n: number }>('SELECT changes() AS n')?.n ?? 0;
      tables += 1;
    }

    const broken = conn.getAllSync<{ table: string }>('PRAGMA main.foreign_key_check');
    if (broken.length > 0) {
      const where = [...new Set(broken.map((r) => r.table))].join(', ');
      throw new Error(`بکاپ ناقص است: ارجاع‌های نادرست در ${where}`);
    }
  });

  return { tables, rows };
}
