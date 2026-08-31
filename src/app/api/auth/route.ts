import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  EDIT_SESSION_COOKIE,
  checkPassword,
  createSessionValue,
  isEditSessionActive,
  sessionMaxAgeSeconds,
} from "@/lib/auth/edit-session";

export async function GET() {
  const active = await isEditSessionActive();
  return NextResponse.json({ active });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const password = body?.password;

  if (typeof password !== "string" || !checkPassword(password)) {
    return NextResponse.json({ error: "סיסמה שגויה" }, { status: 401 });
  }

  const store = await cookies();
  store.set(EDIT_SESSION_COOKIE, createSessionValue(), {
    httpOnly: true,
    sameSite: "lax",
    maxAge: sessionMaxAgeSeconds(),
    path: "/",
  });

  return NextResponse.json({ active: true });
}

export async function DELETE() {
  const store = await cookies();
  store.delete(EDIT_SESSION_COOKIE);
  return NextResponse.json({ active: false });
}
