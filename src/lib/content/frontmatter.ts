import matter from "gray-matter";

export function parseMarkdown<T>(raw: string): { frontmatter: T; content: string } {
  const { data, content } = matter(raw);
  return { frontmatter: data as T, content: content.trim() };
}

export function stringifyMarkdown<T extends object>(
  frontmatter: T,
  content: string
): string {
  return matter.stringify(content.trim() + "\n", frontmatter as Record<string, unknown>);
}
