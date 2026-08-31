import { NextRequest, NextResponse } from "next/server";
import { isEditSessionActive } from "@/lib/auth/edit-session";
import { deletePage, getPage, savePage } from "@/lib/content/pages";
import { ContentFsError } from "@/lib/content/fs";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) {
    return NextResponse.json({ error: "הדף לא נמצא" }, { status: 404 });
  }
  return NextResponse.json(page);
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
    const page = await savePage(slug, content, {
      ...(title ? { title } : {}),
      ...(Array.isArray(tags) ? { tags } : {}),
    });
    return NextResponse.json(page);
  } catch (err) {
    const message =
      err instanceof ContentFsError || err instanceof Error
        ? err.message
        : "שגיאה בשמירת הדף";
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
    await deletePage(slug);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message =
      err instanceof ContentFsError || err instanceof Error
        ? err.message
        : "שגיאה במחיקת הדף";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
