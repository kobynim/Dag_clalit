import { notFound } from "next/navigation";
import Link from "next/link";
import { getCategoriesTree, resolvePath } from "@/lib/content/categories";
import { getPage } from "@/lib/content/pages";
import { getCalculatorDefinition } from "@/lib/content/calculators";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ContentEditorView } from "@/components/content/ContentEditorView";
import { CalculatorRenderer } from "@/components/calculator/CalculatorRenderer";

export default async function CategoryOrPagePage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug: segments } = await params;
  const tree = await getCategoriesTree();
  const { category, subcategory, page } = resolvePath(tree, segments);

  if (segments.length === 1) {
    if (!category) notFound();

    return (
      <div>
        <Breadcrumbs items={[{ label: category.title }]} />
        <h1 className="mb-6 text-2xl font-bold text-slate-800 sm:text-3xl">
          {category.title}
        </h1>
        <div className="space-y-6">
          {category.subcategories.map((sub) => (
            <section key={sub.id}>
              <h2 className="mb-2 text-lg font-bold text-slate-700">
                <Link href={`/${category.slug}/${sub.slug}`} className="hover:text-brand-700">
                  {sub.title}
                </Link>
              </h2>
              {sub.pages.length === 0 ? (
                <p className="text-sm text-slate-400">אין עדיין דפים בתת-קטגוריה זו.</p>
              ) : (
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {sub.pages.map((p) => (
                    <li key={p.slug}>
                      <Link
                        href={`/${category.slug}/${sub.slug}/${p.slug}`}
                        className="block rounded-lg border border-slate-200 bg-white p-3 text-sm font-medium text-slate-700 hover:border-brand-300 hover:text-brand-700"
                      >
                        {p.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </div>
    );
  }

  if (segments.length === 2) {
    if (!category || !subcategory) notFound();

    return (
      <div>
        <Breadcrumbs
          items={[
            { label: category.title, href: `/${category.slug}` },
            { label: subcategory.title },
          ]}
        />
        <h1 className="mb-6 text-2xl font-bold text-slate-800 sm:text-3xl">
          {subcategory.title}
        </h1>
        {subcategory.pages.length === 0 ? (
          <p className="text-sm text-slate-400">אין עדיין דפים בתת-קטגוריה זו.</p>
        ) : (
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {subcategory.pages.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/${category.slug}/${subcategory.slug}/${p.slug}`}
                  className="block rounded-lg border border-slate-200 bg-white p-3 text-sm font-medium text-slate-700 hover:border-brand-300 hover:text-brand-700"
                >
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  if (segments.length === 3) {
    if (!category || !subcategory || !page) notFound();

    const pageData = await getPage(page.slug);
    if (!pageData) notFound();

    const calculator = pageData.frontmatter.calculator
      ? await getCalculatorDefinition(pageData.frontmatter.calculator)
      : null;

    return (
      <div>
        <Breadcrumbs
          items={[
            { label: category.title, href: `/${category.slug}` },
            { label: subcategory.title, href: `/${category.slug}/${subcategory.slug}` },
            { label: pageData.frontmatter.title },
          ]}
        />
        <ContentEditorView
          apiBase={`/api/pages/${page.slug}`}
          historyUrl={`/api/pages/${page.slug}/history`}
          initialTitle={pageData.frontmatter.title}
          initialContent={pageData.content}
          initialUpdatedAt={pageData.frontmatter.updatedAt}
        />
        {calculator && <CalculatorRenderer definition={calculator} />}
      </div>
    );
  }

  notFound();
}
