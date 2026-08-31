import { NextRequest, NextResponse } from "next/server";
import { isEditSessionActive } from "@/lib/auth/edit-session";
import { createPage } from "@/lib/content/pages";
import { ContentFsError } from "@/lib/content/fs";

export async function POST(req: NextRequest) {
  if (!(await isEditSessionActive())) {
    return NextResponse.json({ error: "יש להתחבר למצב עריכה" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const { title, category, subcategory, slugHint } = body ?? {};

  if (!title || !category) {
    return NextResponse.json(
      { error: "יש למלא כותרת וקטגוריה" },
      { status: 400 }
    );
  }

  try {
    const page = await createPage({
      title,
      category,
      subcategory: subcategory ?? "",
      slugHint,
    });
    return NextResponse.json(page, { status: 201 });
  } catch (err) {
    const message =
      err instanceof ContentFsError || err instanceof Error
        ? err.message
        : "שגיאה ביצירת הדף";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
