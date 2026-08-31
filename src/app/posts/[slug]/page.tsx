import { notFound } from "next/navigation";
import { getPost } from "@/lib/content/posts";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ContentEditorView } from "@/components/content/ContentEditorView";

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "עדכונים ומאמרים", href: "/posts" },
          { label: post.frontmatter.title },
        ]}
      />
      <ContentEditorView
        apiBase={`/api/posts/${slug}`}
        historyUrl={`/api/posts/${slug}/history`}
        initialTitle={post.frontmatter.title}
        initialContent={post.content}
        initialUpdatedAt={post.frontmatter.updatedAt}
      />
    </div>
  );
}
