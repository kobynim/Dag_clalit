import { NextRequest, NextResponse } from "next/server";
import { isEditSessionActive } from "@/lib/auth/edit-session";
import { listPageHistory, restorePage } from "@/lib/content/pages";
import { ContentFsError } from "@/lib/content/fs";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const history = await listPageHistory(slug);
  return NextResponse.json({ history });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  if (!(await isEditSessionActive())) {
    return NextResponse.json({ error: "יש להתחבר למצב עריכה" }, { status: 403 });
  }
  const { slug } = await params;
  const body = await req.json().catch(() => null);
  const backupName = body?.backupName;
  if (!backupName) {
    return NextResponse.json({ error: "יש לבחור גיבוי לשחזור" }, { status: 400 });
  }
  try {
    const page = await restorePage(slug, backupName);
    return NextResponse.json(page);
  } catch (err) {
    const message =
      err instanceof ContentFsError || err instanceof Error
        ? err.message
        : "שגיאה בשחזור הגיבוי";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
