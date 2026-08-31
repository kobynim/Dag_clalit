import path from "path";
import {
  POSTS_DIR,
  deleteFileWithBackup,
  fileExists,
  listFiles,
  readTextFile,
  writeTextFileWithBackup,
} from "./fs";
import { parseMarkdown, stringifyMarkdown } from "./frontmatter";
import type { PostData, PostFrontmatter } from "@/types/content";
import { slugify } from "./categories";
import { listBackups, restoreFromBackup, type BackupEntry } from "./history";

function postPath(slug: string): string {
  return path.join(POSTS_DIR, `${slug}.md`);
}

export async function listPostSlugs(): Promise<string[]> {
  const files = await listFiles(POSTS_DIR, ".md");
  return files.map((f) => f.replace(/\.md$/, ""));
}

export async function getPost(slug: string): Promise<PostData | null> {
  const filePath = postPath(slug);
  if (!(await fileExists(filePath))) return null;
  const raw = await readTextFile(filePath);
  return parseMarkdown<PostFrontmatter>(raw);
}

export async function listAllPosts(): Promise<PostData[]> {
  const slugs = await listPostSlugs();
  const posts = await Promise.all(slugs.map((slug) => getPost(slug)));
  return posts
    .filter((p): p is PostData => p !== null)
    .sort(
      (a, b) =>
        new Date(b.frontmatter.updatedAt).getTime() -
        new Date(a.frontmatter.updatedAt).getTime()
    );
}

export async function createPost(input: {
  title: string;
  slugHint?: string;
}): Promise<PostData> {
  const slug = slugify(input.slugHint || input.title);
  const filePath = postPath(slug);
  if (await fileExists(filePath)) {
    throw new Error("כבר קיים עדכון עם כתובת (slug) זהה");
  }
  const frontmatter: PostFrontmatter = {
    title: input.title,
    slug,
    updatedAt: new Date().toISOString(),
    tags: [],
  };
  const raw = stringifyMarkdown(frontmatter, "");
  await writeTextFileWithBackup(filePath, raw);
  return { frontmatter, content: "" };
}

export async function savePost(
  slug: string,
  content: string,
  overrides?: Partial<PostFrontmatter>
): Promise<PostData> {
  const existing = await getPost(slug);
  if (!existing) throw new Error("העדכון לא נמצא");

  const frontmatter: PostFrontmatter = {
    ...existing.frontmatter,
    ...overrides,
    slug,
    updatedAt: new Date().toISOString(),
  };

  const raw = stringifyMarkdown(frontmatter, content);
  await writeTextFileWithBackup(postPath(slug), raw);
  return { frontmatter, content };
}

export async function listPostHistory(slug: string): Promise<BackupEntry[]> {
  return listBackups(`${slug}.md`);
}

export async function restorePost(
  slug: string,
  backupName: string
): Promise<PostData> {
  const raw = await restoreFromBackup(
    postPath(slug),
    `${slug}.md`,
    backupName
  );
  return parseMarkdown<PostFrontmatter>(raw);
}

export async function deletePost(slug: string): Promise<void> {
  await deleteFileWithBackup(postPath(slug));
}
