import Link from "next/link";
import { listAllPosts } from "@/lib/content/posts";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { LastUpdated } from "@/components/content/LastUpdated";

export default async function PostsPage() {
  const posts = await listAllPosts();

  return (
    <div>
      <Breadcrumbs items={[{ label: "עדכונים ומאמרים" }]} />
      <h1 className="mb-6 text-2xl font-bold text-slate-800 sm:text-3xl">
        עדכונים ומאמרים
      </h1>

      {posts.length === 0 ? (
        <p className="text-sm text-slate-400">אין עדיין עדכונים.</p>
      ) : (
        <ul className="space-y-3">
          {posts.map((post) => (
            <li
              key={post.frontmatter.slug}
              className="rounded-lg border border-slate-200 bg-white p-4 hover:border-brand-300"
            >
              <Link
                href={`/posts/${post.frontmatter.slug}`}
                className="text-lg font-medium text-brand-700 hover:underline"
              >
                {post.frontmatter.title}
              </Link>
              <LastUpdated isoDate={post.frontmatter.updatedAt} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
