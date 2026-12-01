/**
 * Marketing access to /media-library: one shared password (Vercel env
 * MEDIA_LIBRARY_PASSWORD) and a signed, http-only cookie that lasts 30 days
 * (signed with MEDIA_LIBRARY_SESSION_SECRET).
 *
 * The cookie carries a fingerprint of the current password, so changing the
 * password on Vercel logs everyone out. Server-only.
 */
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { createServiceClient } from "@/lib/supabase/service";

export const MEDIA_COOKIE = "homeup_media_session";
export const SESSION_SECONDS = 30 * 24 * 60 * 60;
export const MAX_FAILURES_PER_MINUTE = 5;

function password(): string | null {
  return process.env.MEDIA_LIBRARY_PASSWORD?.trim() || null;
}
function secret(): string | null {
  const s = process.env.MEDIA_LIBRARY_SESSION_SECRET?.trim();
  return s && s.length >= 16 ? s : null;
}

export function isMarketingConfigured(): boolean {
  return Boolean(password() && secret());
}

const sha256 = (v: string) => createHash("sha256").update(v).digest();
const b64url = (b: Buffer) => b.toString("base64url");

function sign(payload: string): string {
  return b64url(createHmac("sha256", secret() as string).update(payload).digest());
}

/** Short fingerprint of the current password (not reversible). */
function passwordVersion(): string {
  return sha256(`v1:${password()}`).toString("hex").slice(0, 16);
}

export function checkPassword(input: string): boolean {
  const pw = password();
  if (!pw) return false;
  // Compare fixed-length hashes so the time taken doesn't leak anything.
  return timingSafeEqual(sha256(input), sha256(pw));
}

export function createSessionToken(): string {
  const payload = b64url(
    Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS, pv: passwordVersion() })),
  );
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token || !isMarketingConfigured()) return false;
  const [payload, mac] = token.split(".");
  if (!payload || !mac) return false;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { exp?: number; pv?: string };
    return typeof data.exp === "number" && data.exp > Date.now() / 1000 && data.pv === passwordVersion();
  } catch {
    return false;
  }
}

export async function hasMarketingSession(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(MEDIA_COOKIE)?.value);
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

// ── Slowing down wrong guesses ───────────────────────────────────────────────

/** One-way hash of the caller's IP, salted with the session secret. */
export function ipHash(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || request.headers.get("x-real-ip") || "unknown";
  return sha256(`${secret() ?? ""}:${ip}`).toString("hex");
}

/**
 * Wrong attempts from this network in the last minute, or null if the
 * counter can't be read (for example the table's SQL hasn't been run).
 * Callers refuse sign-in on null, so guessing is never unlimited.
 */
export async function recentFailures(hash: string): Promise<number | null> {
  const supabase = createServiceClient();
  const since = new Date(Date.now() - 60_000).toISOString();
  // A plain select (not a head/count request): a head request returns no
  // error body, so a missing table would look like "0 attempts".
  const { data, error } = await supabase
    .from("media_library_login_attempts")
    .select("id")
    .eq("ip_hash", hash)
    .gte("created_at", since)
    .limit(MAX_FAILURES_PER_MINUTE);
  if (error || !Array.isArray(data)) {
    console.error("[media-library] attempt count failed:", error?.message ?? "no data");
    return null;
  }
  return data.length;
}

export async function recordFailure(hash: string): Promise<void> {
  const supabase = createServiceClient();
  const { error } = await supabase.from("media_library_login_attempts").insert({ ip_hash: hash });
  if (error) console.error("[media-library] could not record attempt:", error.message);
  // Housekeeping: attempts older than a day are no longer needed.
  if (Math.random() < 0.1) {
    const dayAgo = new Date(Date.now() - 86_400_000).toISOString();
    await supabase.from("media_library_login_attempts").delete().lt("created_at", dayAgo);
  }
}
