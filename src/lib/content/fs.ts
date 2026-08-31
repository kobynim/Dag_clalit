import fs from "fs/promises";
import path from "path";

export const CONTENT_DIR = path.join(process.cwd(), "content");
export const PAGES_DIR = path.join(CONTENT_DIR, "pages");
export const POSTS_DIR = path.join(CONTENT_DIR, "posts");
export const CALCULATORS_DIR = path.join(CONTENT_DIR, "calculators");
export const BACKUPS_DIR = path.join(CONTENT_DIR, ".backups");
export const CATEGORIES_FILE = path.join(CONTENT_DIR, "categories.json");

export class ContentFsError extends Error {
  code: string;
  constructor(message: string, code: string) {
    super(message);
    this.name = "ContentFsError";
    this.code = code;
  }
}

function toFriendlyError(err: unknown, action: string): ContentFsError {
  const nodeErr = err as NodeJS.ErrnoException;
  const code = nodeErr?.code ?? "UNKNOWN";
  switch (code) {
    case "ENOSPC":
      return new ContentFsError(
        `אין מספיק מקום פנוי בכונן כדי ${action}. פנו לצוות התמיכה הטכנית.`,
        code
      );
    case "EACCES":
    case "EPERM":
      return new ContentFsError(
        `אין הרשאה ${action}. בדקו הרשאות קבצים בשרת.`,
        code
      );
    case "ENOENT":
      return new ContentFsError(`הקובץ המבוקש לא נמצא (${action}).`, code);
    case "EROFS":
      return new ContentFsError(
        `מערכת הקבצים במצב קריאה בלבד, לא ניתן ${action}.`,
        code
      );
    default:
      return new ContentFsError(
        `שגיאה לא צפויה בעת ${action}: ${nodeErr?.message ?? "unknown error"}`,
        code
      );
  }
}

export async function ensureDirs(): Promise<void> {
  await Promise.all(
    [PAGES_DIR, POSTS_DIR, CALCULATORS_DIR, BACKUPS_DIR].map((dir) =>
      fs.mkdir(dir, { recursive: true })
    )
  );
}

export async function readTextFile(filePath: string): Promise<string> {
  try {
    return await fs.readFile(filePath, "utf-8");
  } catch (err) {
    throw toFriendlyError(err, "לקרוא את הקובץ");
  }
}

export async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

export async function listFiles(dir: string, ext: string): Promise<string[]> {
  try {
    await fs.mkdir(dir, { recursive: true });
    const entries = await fs.readdir(dir);
    return entries.filter((f) => f.endsWith(ext));
  } catch (err) {
    throw toFriendlyError(err, "לקרוא את רשימת הקבצים");
  }
}

/**
 * Writes a file atomically (write to temp file then rename) and keeps a
 * timestamped backup of the previous version, so saves can be undone.
 */
export async function writeTextFileWithBackup(
  filePath: string,
  content: string
): Promise<{ backupPath: string | null }> {
  try {
    await ensureDirs();
    let backupPath: string | null = null;

    if (await fileExists(filePath)) {
      const base = path.basename(filePath);
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      backupPath = path.join(BACKUPS_DIR, `${base}.${timestamp}.bak`);
      const previous = await fs.readFile(filePath, "utf-8");
      await fs.writeFile(backupPath, previous, "utf-8");
    }

    const tmpPath = `${filePath}.tmp-${Date.now()}`;
    await fs.writeFile(tmpPath, content, "utf-8");
    await fs.rename(tmpPath, filePath);

    return { backupPath };
  } catch (err) {
    throw toFriendlyError(err, "לשמור את הקובץ");
  }
}

export async function deleteFileWithBackup(filePath: string): Promise<void> {
  try {
    if (await fileExists(filePath)) {
      const base = path.basename(filePath);
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const backupPath = path.join(
        BACKUPS_DIR,
        `${base}.${timestamp}.deleted.bak`
      );
      const previous = await fs.readFile(filePath, "utf-8");
      await fs.writeFile(backupPath, previous, "utf-8");
      await fs.unlink(filePath);
    }
  } catch (err) {
    throw toFriendlyError(err, "למחוק את הקובץ");
  }
}

export async function listBackupsFor(fileBaseName: string): Promise<
  { name: string; path: string; createdAt: string }[]
> {
  try {
    await fs.mkdir(BACKUPS_DIR, { recursive: true });
    const entries = await fs.readdir(BACKUPS_DIR);
    return entries
      .filter((f) => f.startsWith(fileBaseName))
      .sort()
      .reverse()
      .map((name) => ({
        name,
        path: path.join(BACKUPS_DIR, name),
        createdAt: name.split(fileBaseName + ".")[1]?.split(".bak")[0] ?? "",
      }));
  } catch (err) {
    throw toFriendlyError(err, "לקרוא את היסטוריית הגיבויים");
  }
}
