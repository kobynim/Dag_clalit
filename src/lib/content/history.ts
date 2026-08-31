import path from "path";
import {
  BACKUPS_DIR,
  listBackupsFor,
  readTextFile,
  writeTextFileWithBackup,
} from "./fs";

export interface BackupEntry {
  name: string;
  createdAt: string;
}

export async function listBackups(fileBaseName: string): Promise<BackupEntry[]> {
  const entries = await listBackupsFor(fileBaseName);
  return entries.map(({ name, createdAt }) => ({ name, createdAt }));
}

/**
 * Restores a target file from one of its backups. `backupName` is validated
 * against the real backups list for this file (never trusted as a raw path),
 * which prevents path traversal outside content/.backups.
 */
export async function restoreFromBackup(
  targetPath: string,
  fileBaseName: string,
  backupName: string
): Promise<string> {
  const available = await listBackupsFor(fileBaseName);
  const match = available.find((b) => b.name === backupName);
  if (!match) {
    throw new Error("גיבוי מבוקש לא נמצא");
  }
  const raw = await readTextFile(path.join(BACKUPS_DIR, match.name));
  await writeTextFileWithBackup(targetPath, raw);
  return raw;
}
