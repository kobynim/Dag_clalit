import { NextRequest, NextResponse } from "next/server";
import { isEditSessionActive } from "@/lib/auth/edit-session";
import { createPost, listAllPosts } from "@/lib/content/posts";
import { ContentFsError } from "@/lib/content/fs";

export async function GET() {
  const posts = await listAllPosts();
  return NextResponse.json(posts);
}

export async function POST(req: NextRequest) {
  if (!(await isEditSessionActive())) {
    return NextResponse.json({ error: "יש להתחבר למצב עריכה" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const { title, slugHint } = body ?? {};

  if (!title) {
    return NextResponse.json({ error: "יש למלא כותרת" }, { status: 400 });
  }

  try {
    const post = await createPost({ title, slugHint });
    return NextResponse.json(post, { status: 201 });
  } catch (err) {
    const message =
      err instanceof ContentFsError || err instanceof Error
        ? err.message
        : "שגיאה ביצירת העדכון";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
