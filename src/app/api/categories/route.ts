import { NextRequest, NextResponse } from "next/server";
import { isEditSessionActive } from "@/lib/auth/edit-session";
import {
  addCategory,
  addSubcategory,
  getCategoriesTree,
} from "@/lib/content/categories";
import { ContentFsError } from "@/lib/content/fs";

export async function GET() {
  const tree = await getCategoriesTree();
  return NextResponse.json(tree);
}

export async function POST(req: NextRequest) {
  if (!(await isEditSessionActive())) {
    return NextResponse.json({ error: "יש להתחבר למצב עריכה" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const { type, title, categorySlug } = body ?? {};

  if (!title || (type !== "category" && type !== "subcategory")) {
    return NextResponse.json({ error: "קלט לא תקין" }, { status: 400 });
  }

  try {
    if (type === "category") {
      const category = await addCategory(title);
      return NextResponse.json(category, { status: 201 });
    }
    if (!categorySlug) {
      return NextResponse.json(
        { error: "יש לבחור קטגוריית אב" },
        { status: 400 }
      );
    }
    const subcategory = await addSubcategory(categorySlug, title);
    return NextResponse.json(subcategory, { status: 201 });
  } catch (err) {
    const message =
      err instanceof ContentFsError || err instanceof Error
        ? err.message
        : "שגיאה בעדכון עץ הקטגוריות";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
