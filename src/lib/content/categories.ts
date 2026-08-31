import {
  CATEGORIES_FILE,
  fileExists,
  readTextFile,
  writeTextFileWithBackup,
} from "./fs";
import type {
  Category,
  CategoriesTree,
  PageRef,
  ResolvedPath,
  Subcategory,
} from "@/types/content";

const EMPTY_TREE: CategoriesTree = { categories: [] };

export async function getCategoriesTree(): Promise<CategoriesTree> {
  if (!(await fileExists(CATEGORIES_FILE))) {
    return EMPTY_TREE;
  }
  const raw = await readTextFile(CATEGORIES_FILE);
  try {
    return JSON.parse(raw) as CategoriesTree;
  } catch {
    return EMPTY_TREE;
  }
}

export async function saveCategoriesTree(tree: CategoriesTree): Promise<void> {
  await writeTextFileWithBackup(CATEGORIES_FILE, JSON.stringify(tree, null, 2));
}

export function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || `item-${Date.now()}`;
}

export function findCategory(
  tree: CategoriesTree,
  categorySlug: string
): Category | undefined {
  return tree.categories.find((c) => c.slug === categorySlug);
}

export function findSubcategory(
  category: Category,
  subcategorySlug: string
): Subcategory | undefined {
  return category.subcategories.find((s) => s.slug === subcategorySlug);
}

/**
 * Resolves a URL's path segments against the tree. A category can hold
 * pages directly (no subcategory tier) as well as/instead of subcategories,
 * so a 2-segment path is ambiguous: it may be a subcategory listing
 * (/category/subcategory) or a page directly under a category
 * (/category/page). This tries the subcategory first, then falls back to
 * a direct page.
 */
export function resolvePath(
  tree: CategoriesTree,
  segments: string[]
): ResolvedPath {
  const [categorySlug, second, third] = segments;
  const category = categorySlug ? findCategory(tree, categorySlug) : undefined;
  if (!category) return {};
  if (segments.length === 1) return { category };

  const subcategory = second ? findSubcategory(category, second) : undefined;
  if (subcategory) {
    if (segments.length === 2) return { category, subcategory };
    const page = third ? subcategory.pages.find((p) => p.slug === third) : undefined;
    return page ? { category, subcategory, page } : { category, subcategory };
  }

  if (segments.length === 2) {
    const directPage = category.pages?.find((p) => p.slug === second);
    return directPage ? { category, page: directPage } : { category };
  }

  return { category };
}

export async function addCategory(title: string): Promise<Category> {
  const tree = await getCategoriesTree();
  const slug = slugify(title);
  const category: Category = {
    id: slug,
    slug,
    title,
    subcategories: [],
  };
  tree.categories.push(category);
  await saveCategoriesTree(tree);
  return category;
}

export async function addSubcategory(
  categorySlug: string,
  title: string
): Promise<Subcategory> {
  const tree = await getCategoriesTree();
  const category = findCategory(tree, categorySlug);
  if (!category) throw new Error("קטגוריה לא נמצאה");
  const slug = slugify(title);
  const subcategory: Subcategory = { id: slug, slug, title, pages: [] };
  category.subcategories.push(subcategory);
  await saveCategoriesTree(tree);
  return subcategory;
}

/** subcategorySlug === "" means the page sits directly under the category. */
export async function addPageRef(
  categorySlug: string,
  subcategorySlug: string,
  page: PageRef
): Promise<void> {
  const tree = await getCategoriesTree();
  const category = findCategory(tree, categorySlug);
  if (!category) throw new Error("קטגוריה לא נמצאה");

  if (!subcategorySlug) {
    category.pages = (category.pages ?? []).filter((p) => p.slug !== page.slug);
    category.pages.push(page);
    await saveCategoriesTree(tree);
    return;
  }

  const subcategory = findSubcategory(category, subcategorySlug);
  if (!subcategory) throw new Error("תת-קטגוריה לא נמצאה");
  subcategory.pages = subcategory.pages.filter((p) => p.slug !== page.slug);
  subcategory.pages.push(page);
  await saveCategoriesTree(tree);
}

export async function removePageRef(
  categorySlug: string,
  subcategorySlug: string,
  pageSlug: string
): Promise<void> {
  const tree = await getCategoriesTree();
  const category = findCategory(tree, categorySlug);
  if (!category) return;

  if (!subcategorySlug) {
    category.pages = (category.pages ?? []).filter((p) => p.slug !== pageSlug);
    await saveCategoriesTree(tree);
    return;
  }

  const subcategory = findSubcategory(category, subcategorySlug);
  if (!subcategory) return;
  subcategory.pages = subcategory.pages.filter((p) => p.slug !== pageSlug);
  await saveCategoriesTree(tree);
}

export async function renamePageRef(
  categorySlug: string,
  subcategorySlug: string,
  pageSlug: string,
  newTitle: string
): Promise<void> {
  const tree = await getCategoriesTree();
  const category = findCategory(tree, categorySlug);
  if (!category) return;

  const page = subcategorySlug
    ? findSubcategory(category, subcategorySlug)?.pages.find((p) => p.slug === pageSlug)
    : category.pages?.find((p) => p.slug === pageSlug);

  if (page) {
    page.title = newTitle;
    await saveCategoriesTree(tree);
  }
}
