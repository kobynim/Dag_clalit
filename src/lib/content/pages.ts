import path from "path";
import {
  PAGES_DIR,
  deleteFileWithBackup,
  fileExists,
  listFiles,
  readTextFile,
  writeTextFileWithBackup,
} from "./fs";
import { parseMarkdown, stringifyMarkdown } from "./frontmatter";
import type { PageData, PageFrontmatter } from "@/types/content";
import {
  addPageRef,
  removePageRef,
  renamePageRef,
  slugify,
} from "./categories";
import { listBackups, restoreFromBackup, type BackupEntry } from "./history";

function pagePath(slug: string): string {
  return path.join(PAGES_DIR, `${slug}.md`);
}

export async function listPageSlugs(): Promise<string[]> {
  const files = await listFiles(PAGES_DIR, ".md");
  return files.map((f) => f.replace(/\.md$/, ""));
}

export async function getPage(slug: string): Promise<PageData | null> {
  const filePath = pagePath(slug);
  if (!(await fileExists(filePath))) return null;
  const raw = await readTextFile(filePath);
  return parseMarkdown<PageFrontmatter>(raw);
}

export async function listAllPages(): Promise<PageData[]> {
  const slugs = await listPageSlugs();
  const pages = await Promise.all(slugs.map((slug) => getPage(slug)));
  return pages.filter((p): p is PageData => p !== null);
}

export async function createPage(input: {
  title: string;
  category: string;
  subcategory: string;
  slugHint?: string;
}): Promise<PageData> {
  const slug = slugify(input.slugHint || input.title);
  const filePath = pagePath(slug);
  if (await fileExists(filePath)) {
    throw new Error("כבר קיים דף עם כתובת (slug) זהה");
  }
  const frontmatter: PageFrontmatter = {
    title: input.title,
    category: input.category,
    subcategory: input.subcategory,
    slug,
    updatedAt: new Date().toISOString(),
    tags: [],
  };
  const content = "";
  const raw = stringifyMarkdown(frontmatter, content);
  await writeTextFileWithBackup(filePath, raw);
  await addPageRef(input.category, input.subcategory, {
    slug,
    title: input.title,
  });
  return { frontmatter, content };
}

export async function savePage(
  slug: string,
  content: string,
  overrides?: Partial<PageFrontmatter>
): Promise<PageData> {
  const existing = await getPage(slug);
  if (!existing) throw new Error("הדף לא נמצא");

  const frontmatter: PageFrontmatter = {
    ...existing.frontmatter,
    ...overrides,
    slug,
    updatedAt: new Date().toISOString(),
  };

  const raw = stringifyMarkdown(frontmatter, content);
  await writeTextFileWithBackup(pagePath(slug), raw);

  if (overrides?.title && overrides.title !== existing.frontmatter.title) {
    await renamePageRef(
      frontmatter.category,
      frontmatter.subcategory,
      slug,
      overrides.title
    );
  }

  return { frontmatter, content };
}

export async function listPageHistory(slug: string): Promise<BackupEntry[]> {
  return listBackups(`${slug}.md`);
}

export async function restorePage(
  slug: string,
  backupName: string
): Promise<PageData> {
  const raw = await restoreFromBackup(
    pagePath(slug),
    `${slug}.md`,
    backupName
  );
  return parseMarkdown<PageFrontmatter>(raw);
}

export async function deletePage(slug: string): Promise<void> {
  const existing = await getPage(slug);
  if (!existing) return;
  await deleteFileWithBackup(pagePath(slug));
  await removePageRef(
    existing.frontmatter.category,
    existing.frontmatter.subcategory,
    slug
  );
}
