import { NextRequest, NextResponse } from "next/server";
import { isEditSessionActive } from "@/lib/auth/edit-session";
import { deletePost, getPost, savePost } from "@/lib/content/posts";
import { ContentFsError } from "@/lib/content/fs";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) {
    return NextResponse.json({ error: "העדכון לא נמצא" }, { status: 404 });
  }
  return NextResponse.json(post);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  if (!(await isEditSessionActive())) {
    return NextResponse.json({ error: "יש להתחבר למצב עריכה" }, { status: 403 });
  }

  const { slug } = await params;
  const body = await req.json().catch(() => null);
  const { content, title, tags } = body ?? {};

  if (typeof content !== "string") {
    return NextResponse.json({ error: "תוכן חסר" }, { status: 400 });
  }

  try {
    const post = await savePost(slug, content, {
      ...(title ? { title } : {}),
      ...(Array.isArray(tags) ? { tags } : {}),
    });
    return NextResponse.json(post);
  } catch (err) {
    const message =
      err instanceof ContentFsError || err instanceof Error
        ? err.message
        : "שגיאה בשמירת העדכון";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  if (!(await isEditSessionActive())) {
    return NextResponse.json({ error: "יש להתחבר למצב עריכה" }, { status: 403 });
  }
  const { slug } = await params;
  try {
    await deletePost(slug);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message =
      err instanceof ContentFsError || err instanceof Error
        ? err.message
        : "שגיאה במחיקת העדכון";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
