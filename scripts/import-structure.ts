/**
 * One-time import script (Step 0).
 *
 * Reads the existing categories/subcategories/page-titles structure from
 * data/source-structure.(json|txt) and builds:
 *   - content/categories.json   (the category tree)
 *   - content/pages/<slug>.md   (empty skeleton pages, frontmatter only)
 *
 * It does NOT copy any body text, HTML, CSS or design from anywhere -
 * only the titles/hierarchy you provide in the source file are used.
 *
 * Run with: npm run import-structure
 *
 * Supported input formats (auto-detected by file extension):
 *
 * A category may have pages directly under it with no subcategory tier
 * (common for flat menus) - just omit/empty "subcategory" in the flat row
 * format, or use a category-level "pages" array in the nested format.
 *
 * 1) data/source-structure.json - either:
 *    a) a flat list of rows (subcategory optional):
 *       [
 *         { "category": "קטגוריה א", "subcategory": "תת-קטגוריה", "page": "כותרת דף" },
 *         { "category": "קטגוריה ב", "page": "דף ישירות תחת הקטגוריה" },
 *         ...
 *       ]
 *    b) a nested tree (titles only, no slugs needed):
 *       [
 *         {
 *           "title": "קטגוריה א",
 *           "pages": ["דף ישירות תחת הקטגוריה"],
 *           "subcategories": [
 *             { "title": "תת-קטגוריה", "pages": ["כותרת דף 1", "כותרת דף 2"] }
 *           ]
 *         }
 *       ]
 *
 * 2) data/source-structure.txt - indentation-based outline, 2 spaces (or 1
 *    tab) per level, exactly 3 levels (category / subcategory / page title).
 *    For a flat category with no subcategories, use the JSON format instead.
 *
 *    פרוטוקולים לטיפול במחלות זיהומיות - מבוגרים
 *      דרכי הנשימה
 *        דלקת ריאות נרכשת בקהילה
 *        שפעת עונתית
 *      מערכת העיכול
 *        ...
 *    קטגוריה שנייה
 *      ...
 *
 * Existing categories.json / page files are never overwritten silently -
 * the script merges new titles into the existing tree and skips creating
 * a page file if one with the same slug already exists.
 */

import fs from "fs/promises";
import path from "path";

const ROOT = path.join(__dirname, "..");
const DATA_JSON = path.join(ROOT, "data", "source-structure.json");
const DATA_TXT = path.join(ROOT, "data", "source-structure.txt");
const CATEGORIES_FILE = path.join(ROOT, "content", "categories.json");
const PAGES_DIR = path.join(ROOT, "content", "pages");

interface Row {
  category: string;
  subcategory: string;
  page: string;
}

interface PageRef {
  slug: string;
  title: string;
}
interface Subcategory {
  id: string;
  slug: string;
  title: string;
  pages: PageRef[];
}
interface Category {
  id: string;
  slug: string;
  title: string;
  subcategories: Subcategory[];
  pages?: PageRef[];
}
interface CategoriesTree {
  categories: Category[];
}

function slugify(input: string): string {
  return (
    input
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || `item-${Date.now()}`
  );
}

async function readRowsFromJson(raw: string): Promise<Row[]> {
  const data = JSON.parse(raw);
  if (!Array.isArray(data)) {
    throw new Error("קובץ ה-JSON חייב להיות מערך (array) בשורש");
  }

  // Flat row format
  if (data.length > 0 && "page" in data[0]) {
    return data.map((r: any) => ({
      category: String(r.category ?? "").trim(),
      subcategory: String(r.subcategory ?? "").trim(),
      page: String(r.page ?? "").trim(),
    }));
  }

  // Nested tree format
  const rows: Row[] = [];
  for (const cat of data) {
    const categoryTitle = String(cat.title ?? "").trim();
    for (const pageTitle of cat.pages ?? []) {
      rows.push({ category: categoryTitle, subcategory: "", page: String(pageTitle).trim() });
    }
    for (const sub of cat.subcategories ?? []) {
      const subcategoryTitle = String(sub.title ?? "").trim();
      for (const pageTitle of sub.pages ?? []) {
        rows.push({
          category: categoryTitle,
          subcategory: subcategoryTitle,
          page: String(pageTitle).trim(),
        });
      }
    }
  }
  return rows;
}

function readRowsFromTxt(raw: string): Row[] {
  const lines = raw
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0);

  const rows: Row[] = [];
  let currentCategory = "";
  let currentSubcategory = "";

  for (const line of lines) {
    const indentMatch = line.match(/^(\s*)/);
    const indent = indentMatch ? indentMatch[1] : "";
    const depth = indent.includes("\t")
      ? indent.split("\t").length - 1
      : Math.floor(indent.length / 2);
    const title = line.trim();

    if (depth === 0) {
      currentCategory = title;
      currentSubcategory = "";
    } else if (depth === 1) {
      currentSubcategory = title;
    } else {
      if (!currentCategory || !currentSubcategory) {
        throw new Error(
          `שורה "${title}" נמצאת ברמה עמוקה מדי בלי קטגוריה/תת-קטגוריה מעליה`
        );
      }
      rows.push({ category: currentCategory, subcategory: currentSubcategory, page: title });
    }
  }

  return rows;
}

async function loadExistingTree(): Promise<CategoriesTree> {
  try {
    const raw = await fs.readFile(CATEGORIES_FILE, "utf-8");
    return JSON.parse(raw) as CategoriesTree;
  } catch {
    return { categories: [] };
  }
}

/** row.subcategory === "" means the page sits directly under the category. */
function mergeRowsIntoTree(tree: CategoriesTree, rows: Row[]): CategoriesTree {
  for (const row of rows) {
    if (!row.category || !row.page) continue;

    let category = tree.categories.find((c) => c.title === row.category);
    if (!category) {
      const slug = slugify(row.category);
      category = { id: slug, slug, title: row.category, subcategories: [] };
      tree.categories.push(category);
    }

    if (!row.subcategory) {
      category.pages = category.pages ?? [];
      if (!category.pages.some((p) => p.title === row.page)) {
        category.pages.push({ slug: slugify(row.page), title: row.page });
      }
      continue;
    }

    let subcategory = category.subcategories.find((s) => s.title === row.subcategory);
    if (!subcategory) {
      const slug = slugify(row.subcategory);
      subcategory = { id: slug, slug, title: row.subcategory, pages: [] };
      category.subcategories.push(subcategory);
    }

    if (!subcategory.pages.some((p) => p.title === row.page)) {
      const slug = slugify(row.page);
      subcategory.pages.push({ slug, title: row.page });
    }
  }
  return tree;
}

async function writePageSkeletons(tree: CategoriesTree): Promise<number> {
  await fs.mkdir(PAGES_DIR, { recursive: true });
  let created = 0;

  async function writeOne(page: PageRef, categorySlug: string, subcategorySlug: string) {
    const filePath = path.join(PAGES_DIR, `${page.slug}.md`);
    try {
      await fs.access(filePath);
      return; // already exists - never overwrite
    } catch {
      // does not exist yet, create it
    }

    const frontmatter = [
      "---",
      `title: "${page.title.replace(/"/g, '\\"')}"`,
      `category: "${categorySlug}"`,
      `subcategory: "${subcategorySlug}"`,
      `slug: "${page.slug}"`,
      `updatedAt: "${new Date().toISOString()}"`,
      "tags: []",
      "---",
      "",
      "",
    ].join("\n");

    await fs.writeFile(filePath, frontmatter, "utf-8");
    created++;
  }

  for (const category of tree.categories) {
    for (const page of category.pages ?? []) {
      await writeOne(page, category.slug, "");
    }
    for (const subcategory of category.subcategories) {
      for (const page of subcategory.pages) {
        await writeOne(page, category.slug, subcategory.slug);
      }
    }
  }

  return created;
}

async function main() {
  let raw: string;
  let rows: Row[];

  try {
    raw = await fs.readFile(DATA_JSON, "utf-8");
    rows = await readRowsFromJson(raw);
    console.log(`נקרא קובץ JSON: ${DATA_JSON}`);
  } catch {
    try {
      raw = await fs.readFile(DATA_TXT, "utf-8");
      rows = readRowsFromTxt(raw);
      console.log(`נקרא קובץ טקסט: ${DATA_TXT}`);
    } catch {
      console.error(
        `לא נמצא קובץ קלט. צרו את אחד מהקבצים הבאים:\n  ${DATA_JSON}\n  ${DATA_TXT}`
      );
      process.exit(1);
      return;
    }
  }

  const existingTree = await loadExistingTree();
  const mergedTree = mergeRowsIntoTree(existingTree, rows);

  await fs.mkdir(path.dirname(CATEGORIES_FILE), { recursive: true });
  await fs.writeFile(CATEGORIES_FILE, JSON.stringify(mergedTree, null, 2), "utf-8");

  const createdCount = await writePageSkeletons(mergedTree);

  console.log(`עודכן: ${CATEGORIES_FILE}`);
  console.log(`נוצרו ${createdCount} דפי שלד חדשים בתיקיית content/pages`);
  console.log("הושלם בהצלחה.");
}

main().catch((err) => {
  console.error("שגיאה בייבוא המבנה:", err);
  process.exit(1);
});
