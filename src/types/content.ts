export interface PageRef {
  slug: string;
  title: string;
}

export interface Subcategory {
  id: string;
  slug: string;
  title: string;
  pages: PageRef[];
}

export interface Category {
  id: string;
  slug: string;
  title: string;
  subcategories: Subcategory[];
}

export interface CategoriesTree {
  categories: Category[];
}

export interface PageFrontmatter {
  title: string;
  category: string;
  subcategory: string;
  slug: string;
  updatedAt: string;
  tags: string[];
  /** Optional id of a content/calculators/<id>.json definition to embed on this page. */
  calculator?: string;
}

export interface PageData {
  frontmatter: PageFrontmatter;
  content: string;
}

export interface PostFrontmatter {
  title: string;
  slug: string;
  updatedAt: string;
  tags: string[];
}

export interface PostData {
  frontmatter: PostFrontmatter;
  content: string;
}

export interface ResolvedPath {
  category?: Category;
  subcategory?: Subcategory;
  page?: PageRef;
}

export interface SearchResultItem {
  type: "page" | "post";
  slug: string;
  title: string;
  updatedAt: string;
  excerpt: string;
  href: string;
}
