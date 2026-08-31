import Link from "next/link";
import { listAllPosts } from "@/lib/content/posts";
import { getCategoriesTree } from "@/lib/content/categories";
import { LastUpdated } from "@/components/content/LastUpdated";

export default async function HomePage() {
  const [posts, tree] = await Promise.all([listAllPosts(), getCategoriesTree()]);
  const recentPosts = posts.slice(0, 5);

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-slate-800 sm:text-3xl">
        ברוכים הבאים לאתר ההנחיות הקליניות
      </h1>
      <p className="mb-8 max-w-2xl text-slate-600">
        כאן תמצאו פרוטוקולים, נהלים ומחשבוני מינון פנים-ארגוניים. ניתן לנווט
        לפי קטגוריות בתפריט הצד, לחפש בשדה החיפוש, או לעיין בעדכונים האחרונים.
      </p>

      <section className="mb-10">
        <h2 className="mb-3 text-lg font-bold text-slate-800">עדכונים אחרונים</h2>
        {recentPosts.length === 0 ? (
          <p className="text-sm text-slate-400">אין עדיין עדכונים.</p>
        ) : (
          <ul className="space-y-3">
            {recentPosts.map((post) => (
              <li
                key={post.frontmatter.slug}
                className="rounded-lg border border-slate-200 bg-white p-4 hover:border-brand-300"
              >
                <Link
                  href={`/posts/${post.frontmatter.slug}`}
                  className="font-medium text-brand-700 hover:underline"
                >
                  {post.frontmatter.title}
                </Link>
                <LastUpdated isoDate={post.frontmatter.updatedAt} />
              </li>
            ))}
          </ul>
        )}
        <Link href="/posts" className="mt-3 inline-block text-sm text-brand-700 hover:underline">
          כל העדכונים ←
        </Link>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-slate-800">קטגוריות ראשיות</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tree.categories.map((category) => (
            <Link
              key={category.id}
              href={`/${category.slug}`}
              className="rounded-lg border border-slate-200 bg-white p-4 font-medium text-slate-700 hover:border-brand-300 hover:text-brand-700"
            >
              {category.title}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
