import Link from "next/link";
import { search } from "@/lib/content/search-index";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const results = q ? await search(q) : [];

  return (
    <div>
      <Breadcrumbs items={[{ label: "חיפוש" }]} />
      <h1 className="mb-6 text-2xl font-bold text-slate-800 sm:text-3xl">
        תוצאות חיפוש עבור &quot;{q}&quot;
      </h1>

      {results.length === 0 ? (
        <p className="text-sm text-slate-400">
          {q ? "לא נמצאו תוצאות." : "הקלידו מילת חיפוש."}
        </p>
      ) : (
        <ul className="space-y-3">
          {results.map((result) => (
            <li
              key={`${result.type}-${result.slug}`}
              className="rounded-lg border border-slate-200 bg-white p-4 hover:border-brand-300"
            >
              <Link href={result.href} className="font-medium text-brand-700 hover:underline">
                {result.title}
              </Link>
              <p className="mt-1 text-sm text-slate-500">{result.excerpt}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
