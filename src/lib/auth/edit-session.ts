import crypto from "crypto";
import { cookies } from "next/headers";

export const EDIT_SESSION_COOKIE = "dag_edit_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

function getPassword(): string {
  return process.env.EDIT_MODE_PASSWORD || "clalit-guidelines-2024";
}

function getSecret(): string {
  return process.env.EDIT_SESSION_SECRET || "dag-clalit-local-secret-change-me";
}

function sign(value: string): string {
  return crypto.createHmac("sha256", getSecret()).update(value).digest("hex");
}

export function checkPassword(candidate: string): boolean {
  const expected = getPassword();
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createSessionValue(): string {
  const expires = Date.now() + SESSION_TTL_MS;
  const payload = `${expires}`;
  const signature = sign(payload);
  return `${payload}.${signature}`;
}

export function isValidSessionValue(value: string | undefined): boolean {
  if (!value) return false;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return false;
  if (sign(payload) !== signature) return false;
  const expires = Number(payload);
  if (Number.isNaN(expires)) return false;
  return Date.now() < expires;
}

export async function isEditSessionActive(): Promise<boolean> {
  const store = await cookies();
  return isValidSessionValue(store.get(EDIT_SESSION_COOKIE)?.value);
}

export function sessionMaxAgeSeconds(): number {
  return SESSION_TTL_MS / 1000;
}
