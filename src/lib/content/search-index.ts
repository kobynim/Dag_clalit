import { listAllPages } from "./pages";
import { listAllPosts } from "./posts";
import type { SearchResultItem } from "@/types/content";
import { getCategoriesTree, findCategory, findSubcategory } from "./categories";

function excerptAround(content: string, query: string, radius = 60): string {
  const idx = content.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return content.slice(0, radius * 2).trim();
  const start = Math.max(0, idx - radius);
  const end = Math.min(content.length, idx + query.length + radius);
  const prefix = start > 0 ? "…" : "";
  const suffix = end < content.length ? "…" : "";
  return `${prefix}${content.slice(start, end).trim()}${suffix}`;
}

export async function search(query: string): Promise<SearchResultItem[]> {
  const q = query.trim();
  if (!q) return [];

  const [pages, posts, tree] = await Promise.all([
    listAllPages(),
    listAllPosts(),
    getCategoriesTree(),
  ]);

  const results: SearchResultItem[] = [];

  for (const page of pages) {
    const haystack = `${page.frontmatter.title}\n${page.content}`;
    if (haystack.toLowerCase().includes(q.toLowerCase())) {
      const category = findCategory(tree, page.frontmatter.category);
      const subcategory =
        category && findSubcategory(category, page.frontmatter.subcategory);
      const href =
        category && subcategory
          ? `/${category.slug}/${subcategory.slug}/${page.frontmatter.slug}`
          : `/${page.frontmatter.slug}`;
      results.push({
        type: "page",
        slug: page.frontmatter.slug,
        title: page.frontmatter.title,
        updatedAt: page.frontmatter.updatedAt,
        excerpt: excerptAround(page.content || page.frontmatter.title, q),
        href,
      });
    }
  }

  for (const post of posts) {
    const haystack = `${post.frontmatter.title}\n${post.content}`;
    if (haystack.toLowerCase().includes(q.toLowerCase())) {
      results.push({
        type: "post",
        slug: post.frontmatter.slug,
        title: post.frontmatter.title,
        updatedAt: post.frontmatter.updatedAt,
        excerpt: excerptAround(post.content || post.frontmatter.title, q),
        href: `/posts/${post.frontmatter.slug}`,
      });
    }
  }

  return results.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}
