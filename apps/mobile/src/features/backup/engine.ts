import { desc, eq } from 'drizzle-orm';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import { Directory, File, FileMode, Paths, type FileHandle } from 'expo-file-system';

import { audit } from '@/db/audit';
import { db, restoreDatabase, sqlite, type Database } from '@/db/client';
import { sqlPath } from '@/db/files';
import { backupRuns } from '@/db/schema';
import { runSeeds } from '@/db/seed';
import { readSetting, settingQuery, writeSetting } from '@/db/settings';
import { snapshotDatabase } from '@/db/snapshots';
import type { SqlConnection } from '@/db/write-admission';
import { reconcileAllPatientStatuses } from '@/features/encounters/status';
import { reflagLabValuesIfNeeded } from '@/features/labs/reflag';
import { backfillNoteVersionsIfNeeded } from '@/features/notes/version-queries';
import { rescheduleAllReminders } from '@/features/reminders/reschedule';
import { reindexSearchIfNeeded } from '@/features/search/reindex';
import { deriveKey } from '@/lib/crypto';
import { assertDatasetWrite, reserveDatasetReplacement, type DatasetReplacement } from '@/lib/dataset-write';
import { safeErrorMessage } from '@/lib/error-diagnostic';
import { FileWorkBusyError, fileJobsActive, reserveFileMaintenance } from '@/lib/file-work';
import { newId, stamps, touch } from '@/lib/ids';
import { logError } from '@/platform/error-log';
import { MEDIA_ROOT } from '@/platform/media';

import { checkBackupCopy, type CopyCheck, type CopyFailure, type CopyFile } from './copy-check';
import { recordBackupDelivery } from './delivery-queries';
import {
  archiveEnd,
  archiveStart,
  buildHeader,
  CHUNK_BYTES,
  decodeJson,
  DecryptingReader,
  encodeJson,
  EncryptingWriter,
  ENTRY_FILE,
  ENTRY_MANIFEST,
  entryHeader,
  HEADER_BYTES,
  MAX_MANIFEST_BYTES,
  parseHeader,
  readArchiveStart,
  readEntryHeader,
} from './format';
import { importTables, validateRestoreSchema } from './import';
import { hasBackupKey, loadBackupKey, storeBackupKey } from './keys';
import { isBackupDue, type BackupDelivery } from './logic';
import { parseManifest, type BackupManifest } from './manifest';
import {
  MediaRestoreError,
  placeRestoredMedia,
  putBackDisplacedMedia,
  type DisplacedMedia,
  type MediaFileSystem,
  type MediaPaths,
} from './media-swap';
import { backupFileName, backupNamesToPrune, restoreTargetPath } from './paths';
import {
  backupAutoEnabled,
  backupAutoIncludeMedia,
  backupFolderUri,
  backupIntervalHours,
  backupLastSuccessAt,
  backupLastDelivery,
  restoreInFlight,
  restoreMediaUnresolved,
} from './settings';

/* -------------------------------------------------------------------------- */
/*  Configuration                                                               */
/* -------------------------------------------------------------------------- */

/** Where a restore keeps the files it replaces, under the document folder. */
const DISPLACED_ROOT = 'restore-displaced';

export type BackupConfig = {
  folderUri: string | null;
  autoEnabled: boolean;
  autoIncludeMedia: boolean;
  intervalHours: number;
  lastSuccessAt: number | null;
  lastDelivery: BackupDelivery | null;
};

export async function getBackupConfig(): Promise<BackupConfig> {
  return {
    folderUri: await readSetting(backupFolderUri),
    autoEnabled: await readSetting(backupAutoEnabled),
    autoIncludeMedia: await readSetting(backupAutoIncludeMedia),
    intervalHours: await readSetting(backupIntervalHours),
    lastSuccessAt: await readSetting(backupLastSuccessAt),
    lastDelivery: await readSetting(backupLastDelivery),
  };
}

/* -------------------------------------------------------------------------- */
/*  Folder                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Ask the user for a folder through Android's own picker. The grant is
 * persistable, so automatic backups can keep writing there after restarts.
 * A folder that a sync app watches (Drive, OneDrive, Syncthing) turns every
 * backup into an off-phone copy with no further work.
 */
export async function chooseBackupFolder(): Promise<string | null> {
  let dir: Directory;
  try {
    dir = await Directory.pickDirectoryAsync();
  } catch (error) {
    // Expo SDK 57's Android PickerCancelledException has this stable code.
    // Provider failures are errors; a failed SQL setting write is not Cancel.
    if (error && typeof error === 'object' && 'code' in error && error.code === 'ERR_PICKER_CANCELLED') return null;
    throw error;
  }
  await writeSetting(backupFolderUri, dir.uri);
  return dir.uri;
}

/** The configured folder if it is still reachable; a restored phone has lost the old grant. */
export function openBackupFolder(uri: string | null): Directory | null {
  if (!uri) return null;
  try {
    const dir = new Directory(uri);
    return dir.exists ? dir : null;
  } catch {
    return null;
  }
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                     */
/* -------------------------------------------------------------------------- */

/** A fresh, empty scratch folder in the app cache. */
function workDir(name: string): Directory {
  const dir = new Directory(Paths.cache, name);
  if (dir.exists) dir.delete();
  dir.create({ intermediates: true });
  return dir;
}

/**
 * Scratch folders hold plaintext — a database snapshot, unpacked media — so
 * they are removed on every exit path, success or failure.
 */
function removeQuietly(entry: Directory | File | null): void {
  try {
    if (entry?.exists) entry.delete();
  } catch {
    // Leftovers are cleared the next time the folder is used.
  }
}

function backupFileSize(file: File): number {
  const size = file.size;
  if (size == null || !Number.isSafeInteger(size) || size < 0)
    throw new Error('اندازهٔ فایل بکاپ خوانده نشد؛ دوباره تلاش کنید.');
  return size;
}

function listMediaFiles(): { file: File; path: string; sizeBytes: number }[] {
  const root = new Directory(Paths.document, MEDIA_ROOT);
  const out: { file: File; path: string; sizeBytes: number }[] = [];
  if (!root.exists) return out;
  const walk = (dir: Directory, prefix: string) => {
    for (const entry of dir.list()) {
      if (entry instanceof Directory) walk(entry, `${prefix}/${entry.name}`);
      else out.push({ file: entry, path: `${prefix}/${entry.name}`, sizeBytes: backupFileSize(entry) });
    }
  };
  walk(root, MEDIA_ROOT);
  return out;
}

async function streamFileInto(writer: EncryptingWriter, file: File, expectedSize: number): Promise<void> {
  const changed = () => new Error('فایل هنگام ساخت بکاپ تغییر کرد؛ بکاپ کامل نشد. دوباره تلاش کنید.');
  if (backupFileSize(file) !== expectedSize) throw changed();
  const handle = file.open(FileMode.ReadOnly);
  try {
    let left = expectedSize;
    while (left > 0) {
      const bytes = handle.readBytes(Math.min(CHUNK_BYTES, left));
      if (!bytes.length || bytes.length > left) throw changed();
      await writer.write(bytes);
      left -= bytes.length;
    }
    // The entry header promises one exact length. Authentication alone cannot
    // detect a writer that encrypted more/fewer bytes than that promise.
    if (handle.readBytes(1).length || backupFileSize(file) !== expectedSize) throw changed();
  } finally {
    handle.close();
  }
}

/** How many migrations the live database has applied — its schema version. */
function migrationCount(): number {
  try {
    const count = sqlite.getFirstSync<{ n: number }>('SELECT count(*) AS n FROM __drizzle_migrations')?.n;
    if (count == null || !Number.isSafeInteger(count) || count < 1) throw new Error('Invalid local migration count');
    return count;
  } catch {
    // Startup has already migrated the live database. Unknown cannot be schema
    // zero: it would publish incorrect metadata or mislabel a valid old backup.
    // Reading historic manifests (including zero) remains backward compatible.
    throw new Error('نسخهٔ دیتابیس خوانده نشد؛ بکاپ یا بازگردانی را دوباره امتحان کنید.');
  }
}

const COUNTED_TABLES = ['patients', 'notes', 'orders', 'lab_panels', 'attachments', 'doctors', 'topics', 'follow_ups'];

function rowCounts(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const t of COUNTED_TABLES) {
    out[t] = sqlite.getFirstSync<{ n: number }>(`SELECT count(*) AS n FROM "${t}" WHERE deleted_at IS NULL`)?.n ?? 0;
  }
  return out;
}

/* -------------------------------------------------------------------------- */
/*  Create                                                                      */
/* -------------------------------------------------------------------------- */

export type BackupProgress = {
  phase: 'snapshot' | 'encrypt' | 'copy' | 'done';
  fraction: number;
};

export type BackupResult = {
  file: File;
  fileName: string;
  sizeBytes: number;
  savedTo: string | null;
  copyCheck: CopyCheck | null;
  manifest: BackupManifest;
};

/** One backup or restore at a time; both read and rewrite the same files. */
let running = false;

/** Recovery state is not a preference: malformed JSON cannot mean "nothing
 * to recover", because that would delete the only displaced media copies.
 * Missing/null is valid; an unreadable marker refuses destructive work.
 */
async function readRestoreMarker() {
  const row = (await settingQuery(restoreInFlight))[0];
  if (!row) return null;
  try {
    return restoreInFlight.schema.parse(JSON.parse(row.value ?? ''));
  } catch {
    throw new Error('اطلاعات بازگردانی ناتمام خوانا نیست. فایل‌های کنارگذاشته‌شده حفظ شدند؛ اطلاعات را پاک نکنید.');
  }
}

/**
 * Build an encrypted backup in the app cache, then copy it to the configured
 * folder if there is one. The cache copy is returned so the caller can also
 * hand it to the share sheet.
 */
export async function createBackup({
  includeMedia,
  trigger,
  copyToFolder = true,
  onProgress,
}: {
  includeMedia: boolean;
  trigger: 'auto' | 'manual';
  copyToFolder?: boolean;
  onProgress?: (p: BackupProgress) => void;
}): Promise<BackupResult> {
  if (running) throw new Error('یک بکاپ دیگر در حال انجام است.');
  const runId = newId();
  const startedAt = new Date();
  const releaseFiles = reserveFileMaintenance();
  running = true;
  let snapshot: File | null = null;

  try {
    // Manual copies must not spread the same unresolved dataset that automatic
    // backup refuses. Recovery owns this marker until its media are put back.
    if ((await readRestoreMarker()) != null || (await readSetting(restoreMediaUnresolved)) > 0) {
      throw new Error('بازگردانی قبلی ناتمام است. ابتدا از پیام «بازگردانی ناتمام» فایل‌ها را برگردانید.');
    }
    await db.insert(backupRuns).values({
      id: runId,
      ...stamps(startedAt),
      startedAt,
      trigger,
      status: 'running',
      includesMedia: includeMedia,
      isEncrypted: true,
    });

    const stored = await loadBackupKey();
    if (!stored) throw new Error('رمز بکاپ تنظیم نشده است.');

    onProgress?.({ phase: 'snapshot', fraction: 0 });
    const work = workDir('backup-work');

    // VACUUM INTO gives a consistent, compacted copy even while the app is
    // writing, which a raw file copy of a WAL-mode database does not.
    snapshot = new File(work, 'medos.db');
    sqlite.execSync(`VACUUM INTO '${sqlPath(snapshot.uri)}'`);

    const media = includeMedia ? listMediaFiles() : [];
    const snapshotBytes = backupFileSize(snapshot);
    const mediaBytes = media.reduce((sum, m) => sum + m.sizeBytes, 0);
    const totalBytes = snapshotBytes + mediaBytes;

    const manifest: BackupManifest = {
      app: 'MedOS',
      appVersion: Constants.expoConfig?.version ?? null,
      createdAt: startedAt.toISOString(),
      schemaMigrations: migrationCount(),
      includesMedia: includeMedia,
      counts: rowCounts(),
      mediaFiles: media.length,
      mediaBytes,
      device: Device.modelName ?? null,
    };

    const fileName = backupFileName(startedAt, includeMedia, runId);
    const out = new File(work, fileName);
    out.create({ overwrite: true });
    const handle = out.open(FileMode.Truncate);

    try {
      const writer = await EncryptingWriter.open(handle, stored.key, buildHeader(stored.kdf, stored.salt));
      const report = () =>
        onProgress?.({ phase: 'encrypt', fraction: totalBytes ? Math.min(writer.bytesIn / totalBytes, 1) : 1 });

      await writer.write(archiveStart());
      const manifestBytes = encodeJson(manifest);
      await writer.write(entryHeader(ENTRY_MANIFEST, 'manifest.json', manifestBytes.length));
      await writer.write(manifestBytes);

      await writer.write(entryHeader(ENTRY_FILE, 'db/medos.db', snapshotBytes));
      await streamFileInto(writer, snapshot, snapshotBytes);
      report();

      for (const m of media) {
        await writer.write(entryHeader(ENTRY_FILE, m.path, m.sizeBytes));
        await streamFileInto(writer, m.file, m.sizeBytes);
        report();
      }

      await writer.write(archiveEnd());
      await writer.finish();
    } finally {
      handle.close();
    }
    removeQuietly(snapshot);

    let savedTo: string | null = null;
    let checked: CopyCheck | null = null;
    if (copyToFolder) {
      const folder = openBackupFolder(await readSetting(backupFolderUri));
      if (folder) {
        onProgress?.({ phase: 'copy', fraction: 0 });
        await out.copy(folder, { overwrite: false });
        let failedStep: CopyFailure | null = null;
        /*
         * Read the destination back before anything is deleted. A copy onto a
         * storage provider can come back without throwing and still leave a
         * short, missing or wrong file; rotating on that word alone would
         * delete good older backups to make room for a broken one.
         */
        checked = checkBackupCopy(
          copyFile(out),
          () => {
            // SAF document URIs must come from the provider, not a composed path.
            const copied = folder
              .list()
              .find((entry): entry is File => entry instanceof File && entry.name === out.name);
            return copied ? copyFile(copied) : undefined;
          },
          () => rotateBackups(folder, fileName),
          (f) => onProgress?.({ phase: 'copy', fraction: f }),
          (why) => {
            failedStep = why;
          },
        );
        if (checked === 'failed') {
          // Sizes and the failed step only — no file names, no data. Without
          // this the owner's report is "it says the backup failed" and nothing else.
          logError(new Error(), {
            source: 'handled',
            context: 'backup: verifying destination copy',
            code: failedStep ?? undefined,
            bytes: out.size ?? undefined,
          });
          throw new Error('بررسی فایل بکاپ در مقصد کامل نشد. بکاپ‌های قبلی نگه داشته شدند؛ دوباره تلاش کنید.');
        }
        savedTo = folder.uri;
      } else if (trigger === 'auto') {
        throw new Error('پوشه‌ی بکاپ در دسترس نیست. از صفحه‌ی بکاپ دوباره انتخابش کنید.');
      }
    }

    const sizeBytes = out.size ?? 0;
    await db
      .update(backupRuns)
      .set({
        status: 'success',
        finishedAt: new Date(),
        destination: savedTo ?? 'cache',
        fileName,
        sizeBytes,
        rowCounts: manifest.counts,
        schemaVersion: manifest.schemaMigrations,
        ...touch(),
      })
      .where(eq(backupRuns.id, runId));
    // "Last backup" means a copy that left the app. A file sitting in the
    // cache is not a backup: Android clears that folder, and the phone it is
    // on is the thing being backed up. Sharing it marks it delivered.
    if (savedTo && checked != null) recordBackupDelivery(checked, Date.now());
    await audit('backup.created', {
      summary: fileName,
      // `checked` says how far the copy could be proved, not how it went.
      detail: { trigger, includeMedia, sizeBytes, savedTo, checked },
    });

    onProgress?.({ phase: 'done', fraction: 1 });
    return { file: out, fileName, sizeBytes, savedTo, copyCheck: checked, manifest };
  } catch (e) {
    await db
      .update(backupRuns)
      .set({
        status: 'failed',
        finishedAt: new Date(),
        errorText: safeErrorMessage(e),
        ...touch(),
      })
      .where(eq(backupRuns.id, runId))
      .catch(() => undefined);
    throw e;
  } finally {
    removeQuietly(snapshot);
    running = false;
    releaseFiles();
  }
}

/**
 * The real file system, for `media-swap`.
 *
 * `moveSync` repoints the instance it is called on, so every destination is
 * built again from its path rather than a `File` being reused.
 */
const mediaFs: MediaFileSystem = {
  exists: (path) => new File(path).exists,
  ensureParent: (path) => new File(path).parentDirectory.create({ intermediates: true, idempotent: true }),
  move: (from, to, options) => new File(from).moveSync(new File(to), options),
};

/**
 * Where a restore keeps the files it is replacing.
 *
 * In the document folder, not the cache scratch: the scratch is deleted on the
 * way out of every restore, and these are the only copy of files the live
 * database still points at. One folder per restore, so an earlier run that
 * could not put everything back is not cleared away by the next one.
 */
function displacedDir(runId: string): Directory {
  const dir = new Directory(Paths.document, `${DISPLACED_ROOT}/${runId}`);
  dir.create({ intermediates: true, idempotent: true });
  return dir;
}

/** Every file kept in a displaced folder, by the path it came from. */
function listDisplaced(dir: Directory): DisplacedMedia[] {
  const out: DisplacedMedia[] = [];
  const walk = (folder: Directory, prefix: string) => {
    for (const entry of folder.list()) {
      const path = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry instanceof Directory) walk(entry, path);
      else out.push({ savedPath: entry.uri, path });
    }
  };
  if (dir.exists) walk(dir, '');
  return out;
}

const livePaths: MediaPaths = {
  target: (path) => new File(Paths.document, path).uri,
  // Unused on the way back: a file being put back is not displaced again.
  displaced: () => {
    throw new Error('unreachable');
  },
};

/**
 * Finish undoing a restore that the app was killed in the middle of.
 *
 * Run before anything reads a media file. A marker in the database means the
 * files were replaced but the database was not: the dataset on this phone is
 * still the old one, so the files it points at have to be the old ones too.
 * Once the marker is gone the displaced copies are only clutter, and go.
 *
 * Returns the files it could not put back — those are kept where they are,
 * because they exist nowhere else.
 */
export async function recoverInterruptedRestore(): Promise<{ putBack: number; failed: DisplacedMedia[] }> {
  if (running) throw new Error('یک بکاپ یا بازگردانی در حال انجام است؛ چند لحظه بعد دوباره امتحان کنید.');
  const releaseFiles = reserveFileMaintenance();
  running = true;
  try {
    return await recoverRestoreMedia();
  } finally {
    running = false;
    releaseFiles();
  }
}

/** Caller already holds the same exclusion as backup and restore. */
async function recoverRestoreMedia(database: Database = db): Promise<{ putBack: number; failed: DisplacedMedia[] }> {
  const marker = await readRestoreMarker();
  const root = new Directory(Paths.document, DISPLACED_ROOT);

  if (!marker) {
    // The restore committed (or none ran): whatever it set aside is obsolete.
    if (root.exists) removeQuietly(root);
    await writeSetting(restoreMediaUnresolved, 0, database);
    return { putBack: 0, failed: [] };
  }

  const dir = new Directory(Paths.document, `${DISPLACED_ROOT}/${marker.dir}`);
  const displaced = listDisplaced(dir);
  const failed = putBackDisplacedMedia(mediaFs, livePaths, displaced);
  await writeSetting(restoreMediaUnresolved, failed.length, database);
  if (failed.length === 0) {
    removeQuietly(dir);
    await writeSetting(restoreInFlight, null, database);
  } else {
    logError(new Error(), {
      source: 'handled',
      context: 'restore.media.recovery',
      count: failed.length,
    });
  }
  await audit(
    'backup.restoreRolledBack',
    {
      detail: { putBack: displaced.length - failed.length, kept: failed.length },
    },
    database,
  );
  return { putBack: displaced.length - failed.length, failed };
}

/**
 * The user confirmed a shared backup really reached somewhere.
 *
 * Not called on the share sheet closing: `Sharing.shareAsync` resolves whether
 * the file was sent or the sheet was dismissed, so only the user can say.
 */
export async function markBackupDelivered(result: BackupResult, generation: number): Promise<void> {
  assertDatasetWrite(generation);
  if (result.savedTo) return;
  // A delayed share confirmation is evidence about the original snapshot.
  // Never advance its timestamp or replace a newer folder receipt.
  const at = Date.parse(result.manifest.createdAt);
  recordBackupDelivery('confirmed', at);
}

/** Adapt native handles without assuming a provider supports open/read-back. */
function copyFile(file: File): CopyFile {
  return {
    get size() {
      return file.size;
    },
    get digest() {
      return file.md5 ?? null;
    },
    open: () => file.open(FileMode.ReadOnly),
  };
}

/** Keep the newest few of each kind; never let daily DB-only backups push out the last full one. */
function rotateBackups(folder: Directory, verifiedName: string): void {
  const files = folder.list().filter((entry): entry is File => entry instanceof File);
  const obsolete = backupNamesToPrune(
    files.map((file) => file.name),
    verifiedName,
  );
  for (const f of files.filter((file) => obsolete.has(file.name))) {
    try {
      f.delete();
    } catch {
      // A file we cannot delete is only wasted space; never fail a backup over it.
    }
  }
}

export function backupHistoryQuery(limit = 10) {
  return db.select().from(backupRuns).orderBy(desc(backupRuns.startedAt)).limit(limit);
}

/** A run left "running" by a killed app would otherwise look in progress forever. */
export async function markStaleRunsFailed(): Promise<void> {
  if (running) return;
  await db
    .update(backupRuns)
    .set({ status: 'failed', errorText: 'اپ در میانه‌ی بکاپ بسته شد', finishedAt: new Date(), ...touch() })
    .where(eq(backupRuns.status, 'running'));
}

/* -------------------------------------------------------------------------- */
/*  Automatic                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Run a backup if one is due. Called on launch and whenever the app comes to
 * the foreground; does nothing unless a passphrase and a folder are set up.
 */
export async function runAutoBackupIfDue(): Promise<'skipped' | 'done' | 'failed'> {
  if (running || fileJobsActive()) return 'skipped';
  // A dataset whose files were not put back is not a thing to copy anywhere
  // automatically; backing it up would spread the disagreement.
  if ((await readSetting(restoreMediaUnresolved)) > 0) return 'skipped';
  const cfg = await getBackupConfig();
  if (!cfg.autoEnabled || !cfg.folderUri || !(await hasBackupKey())) return 'skipped';
  if (!isBackupDue(cfg.lastSuccessAt, cfg.intervalHours, Date.now())) return 'skipped';
  try {
    await createBackup({ includeMedia: cfg.autoIncludeMedia, trigger: 'auto' });
    return 'done';
  } catch (error) {
    // Another job may start while configuration/key reads await. No backup
    // run was inserted when acquisition refused; try on the next foreground.
    if (error instanceof FileWorkBusyError) return 'skipped';
    // The failure is recorded in backup_runs and shown on the backup screen.
    return 'failed';
  }
}

/* -------------------------------------------------------------------------- */
/*  Restore                                                                     */
/* -------------------------------------------------------------------------- */

export type RestoreProgress = { phase: 'key' | 'files' | 'database' | 'done'; fraction: number };

export type RestoreResult = {
  manifest: BackupManifest;
  tables: number;
  rows: number;
  files: number;
  reminders: number;
  /** Steps that failed *after* the data was already back. Not a failed restore. */
  warnings: string[];
};

/** Attach the restored snapshot and copy it into the live database. */
function withAttachedBackup<T>(snapshot: File, connection: SqlConnection, read: () => T): T {
  connection.execSync(`ATTACH DATABASE '${sqlPath(snapshot.uri)}' AS restore_src`);
  try {
    return read();
  } finally {
    // Cleanup cannot turn a committed import into an apparent failed restore.
    tidyUp('DETACH DATABASE restore_src', connection);
  }
}

function importDatabase(snapshot: File, connection: SqlConnection): { tables: number; rows: number } {
  // Foreign keys are enforced per statement; while tables are emptied and
  // refilled one by one they are briefly inconsistent, so enforcement pauses.
  connection.execSync('PRAGMA foreign_keys = OFF');
  try {
    return withAttachedBackup(snapshot, connection, () => importTables(connection));
  } finally {
    tidyUp('PRAGMA foreign_keys = ON', connection);
  }
}

function tidyUp(statement: string, connection: SqlConnection): void {
  try {
    connection.execSync(statement);
  } catch (e) {
    logError(e, { source: 'handled', context: `restore cleanup: ${statement}` });
  }
}

/**
 * Restore a backup file over the current data.
 *
 * The order is what makes this safe:
 *
 * 1. The whole file is decrypted into a scratch folder. Every chunk is
 *    authenticated and the end of the stream is checked, so a wrong
 *    passphrase, a damaged file or a foreign file fails here — before a
 *    single byte of the live data has changed.
 * 2. A plain snapshot of the current database is kept, so even a successful
 *    restore of the wrong backup can be undone.
 * 3. Media files are moved into place, and any file they replace is kept in
 *    the scratch folder until the database is in. A photo the old database
 *    does not reference is harmless; a database row whose photo has been
 *    replaced by another dataset's bytes is not.
 * 4. The database is replaced in one transaction. If that fails, the replaced
 *    files are put back, so the rolled-back database still matches its media.
 */
export async function restoreBackup({
  fileUri,
  passphrase,
  onProgress,
}: {
  fileUri: string;
  passphrase: string;
  onProgress?: (p: RestoreProgress) => void;
}): Promise<RestoreResult> {
  if (running) throw new Error('یک بکاپ در حال انجام است؛ چند لحظه بعد دوباره امتحان کنید.');
  const releaseFiles = reserveFileMaintenance();
  let replacement: DatasetReplacement;
  try {
    replacement = reserveDatasetReplacement();
  } catch (error) {
    releaseFiles();
    throw error;
  }
  let trusted: ReturnType<typeof restoreDatabase>;
  try {
    trusted = restoreDatabase(replacement);
  } catch (error) {
    replacement.release();
    releaseFiles();
    throw error;
  }
  // Reserve before the first await: foreground automatic backup or another
  // restore must not enter while recovery still owns the displaced files.
  running = true;

  let handle: FileHandle | null = null;
  let work: Directory | null = null;
  // Hoisted so the exit paths can decide whether to keep it: it holds the only
  // copy of every file this restore replaced.
  let kept: Directory | null = null;
  try {
    const unfinished = await recoverRestoreMedia(trusted.db);
    if (unfinished.failed.length > 0) {
      throw new Error('بازگردانی قبلی ناتمام است. ابتدا از پیام «بازگردانی ناتمام» فایل‌ها را برگردانید.');
    }
    const source = new File(fileUri);
    handle = source.open(FileMode.ReadOnly);
    const header = parseHeader(handle.readBytes(HEADER_BYTES));
    const key = await deriveKey(passphrase, header.salt, header.kdf, (f) =>
      onProgress?.({ phase: 'key', fraction: f }),
    );
    const reader = await DecryptingReader.open(handle, key, header, source.size ?? 0);

    await readArchiveStart(reader);
    const first = await readEntryHeader(reader);
    if (!first || first.type !== ENTRY_MANIFEST || first.size > MAX_MANIFEST_BYTES) {
      throw new Error('فهرست محتوای بکاپ پیدا نشد.');
    }
    const manifest = parseManifest(decodeJson(await reader.readExactly(first.size)));
    if (manifest.schemaMigrations > migrationCount()) {
      // Its newer columns and tables would be silently dropped on the way in.
      throw new Error('این بکاپ با نسخه‌ی جدیدتری از MedOS ساخته شده است. اول اپ را به‌روز کنید، بعد بازگردانی کنید.');
    }

    // 1. Unpack everything into the scratch folder.
    work = workDir('restore-work');
    let dbFile: File | null = null;
    const media: { staged: File; path: string }[] = [];
    for (;;) {
      const entry = await readEntryHeader(reader);
      if (!entry) break;
      const kind = entry.type === ENTRY_FILE ? restoreTargetPath(entry.path) : null;
      if (!kind) {
        // Unknown entries are skipped, so a newer format can add some.
        await reader.pipe(entry.size, () => {});
        continue;
      }
      const staged = kind === 'database' ? new File(work, 'medos.db') : new File(work, entry.path);
      staged.create({ intermediates: true, overwrite: true });
      const out = staged.open(FileMode.Truncate);
      try {
        await reader.pipe(entry.size, (bytes) => out.writeBytes(bytes));
      } finally {
        out.close();
      }
      if (kind === 'database') dbFile = staged;
      else media.push({ staged, path: entry.path });
      onProgress?.({ phase: 'files', fraction: reader.progress });
    }
    await reader.finish();
    if (!dbFile) throw new Error('دیتابیس داخل این بکاپ نبود.');
    withAttachedBackup(dbFile, trusted.sqlite, () => validateRestoreSchema(trusted.sqlite));

    // 2. Keep a way back.
    snapshotDatabase('pre-restore', 3, Date.now(), trusted.sqlite);

    /*
     * 3. Media into place, keeping whatever was there.
     *
     * The database import can still fail and roll back, and a rolled-back
     * database expects the files it knew. Any file being replaced is moved
     * into a folder of its own — not the scratch folder, which is deleted on
     * the way out — and abandoned only once the new database is committed.
     */
    const keptDir = displacedDir(newId());
    kept = keptDir;
    // Written before the first file moves and wiped by the import itself: see
    // `restoreInFlight`. Between the two, a killed app is recoverable.
    await writeSetting(restoreInFlight, { dir: keptDir.name, at: Date.now() }, trusted.db);
    const paths: MediaPaths = {
      target: (path) => new File(Paths.document, path).uri,
      displaced: (path) => new File(keptDir, path).uri,
    };
    const displaced: DisplacedMedia[] = placeRestoredMedia(
      mediaFs,
      paths,
      media.map((m) => ({ stagedPath: m.staged.uri, path: m.path })),
    );

    /*
     * 4. The database.
     *
     * Everything from here to the commit is inside one catch, not just the
     * import: a progress callback that throws, or anything else between the
     * files moving and the database landing, leaves exactly the same
     * disagreement and has to undo exactly the same move.
     */
    let imported: { tables: number; rows: number };
    try {
      onProgress?.({ phase: 'database', fraction: 0 });
      imported = importDatabase(dbFile, trusted.sqlite);
    } catch (e) {
      throw new MediaRestoreError(e, putBackDisplacedMedia(mediaFs, paths, displaced));
    }

    // Outside the media-rollback catch: subscriber failures cannot undo media
    // after SQL committed. Old editing intents are invalid before any await.
    replacement.committed();

    // Committed: the files that were replaced are not coming back.
    removeQuietly(kept);

    /*
     * From this point the data is back, and the rest is housekeeping. A
     * failure here must not be reported as "restore failed" — the user would
     * think their records were untouched when in fact they were replaced.
     * Each step is collected as a warning instead.
     */
    const warnings: string[] = [];
    const housekeeping = async (what: string, step: () => Promise<unknown>) => {
      try {
        await step();
      } catch (e) {
        warnings.push(what);
        logError(e, { source: 'handled', context: `restore: ${what}` });
      }
    };

    await housekeeping('فهرست‌های پیش‌فرض', runSeeds);
    await housekeeping('بازسازی جست‌وجو', reindexSearchIfNeeded);
    // The restored rows were flagged by whichever build wrote them.
    await housekeeping('بازبینی پرچم آزمایش‌ها', reflagLabValuesIfNeeded);
    // The same passes the app runs at startup. A restore replaces the dataset
    // without restarting the app, so whatever those would have corrected has
    // to be corrected here too — otherwise it waits for the next launch.
    await housekeeping('هماهنگی وضعیت بیماران', reconcileAllPatientStatuses);
    await housekeeping('تاریخچه‌ی نوت‌ها', backfillNoteVersionsIfNeeded);
    // The reminders the OS holds belong to the data just replaced, and the ids
    // in the backup to the phone that made it: start over from the rows.
    let reminders = 0;
    await housekeeping('یادآورها', async () => {
      const rescheduled = await rescheduleAllReminders();
      // All reminder kinds are counted, or the number under-reports
      // what was actually put back.
      reminders = rescheduled.followUps + rescheduled.occasions + rescheduled.tasks;
    });
    // Keep backing up with the same passphrase on this phone from now on.
    await housekeeping('ذخیره‌ی رمز بکاپ', () => storeBackupKey({ key, salt: header.salt, kdf: header.kdf }));
    await audit('backup.restored', {
      summary: manifest.createdAt,
      detail: {
        tables: imported.tables,
        rows: imported.rows,
        files: media.length,
        device: manifest.device,
        warnings,
      },
    });

    // Native handle cleanup and final UI feedback happen after commit. They
    // cannot truthfully turn a changed dataset into "restore did not happen".
    await housekeeping('بستن فایل بکاپ', async () => {
      const closing = handle;
      handle = null;
      closing?.close();
    });
    await housekeeping('نمایش پایان بازگردانی', async () => onProgress?.({ phase: 'done', fraction: 1 }));
    return { manifest, ...imported, files: media.length, reminders, warnings };
  } catch (e) {
    // A file that could not be put back exists nowhere else. The folder stays,
    // and the error the user reads says so.
    if (e instanceof MediaRestoreError && e.notPutBack.length > 0) {
      // The marker stays too: those files are still the live database's.
      await writeSetting(restoreMediaUnresolved, e.notPutBack.length, trusted.db).catch((error) =>
        logError(error, { source: 'handled', context: 'restore: recording unresolved media' }),
      );
      logError(e, {
        source: 'handled',
        context: 'restore.media.recovery',
        count: e.notPutBack.length,
      });
    } else if (kept != null) {
      // A failed recovery belongs to an earlier attempt. Do not clear its
      // marker or only remaining copies when this attempt has not staged any.
      removeQuietly(kept);
      await writeSetting(restoreInFlight, null, trusted.db).catch(() => undefined);
    }
    throw e;
  } finally {
    try {
      handle?.close();
    } catch (e) {
      // Preserve the original pre-commit failure, and always release exclusion.
      logError(e, { source: 'handled', context: 'restore: closing source after failure' });
    } finally {
      removeQuietly(work);
      running = false;
      replacement.release();
      releaseFiles();
    }
  }
}
