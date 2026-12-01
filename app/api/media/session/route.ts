import { NextResponse } from "next/server";
import {
  MAX_FAILURES_PER_MINUTE,
  MEDIA_COOKIE,
  SESSION_SECONDS,
  checkPassword,
  createSessionToken,
  ipHash,
  isMarketingConfigured,
  recentFailures,
  recordFailure,
  sessionCookieOptions,
} from "@/lib/media/marketing-session";

export const dynamic = "force-dynamic";

const HEADERS = { "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store" };

/** POST /api/media/session { password }: Marketing sign-in. */
export async function POST(request: Request) {
  if (!isMarketingConfigured()) {
    return NextResponse.json({ error: "The media library password hasn't been set up yet." }, { status: 503, headers: HEADERS });
  }

  const hash = ipHash(request);
  const failures = await recentFailures(hash);
  if (failures === null) {
    return NextResponse.json(
      { error: "Sign-in isn't fully set up yet (attempt counter unavailable). Ask an admin." },
      { status: 503, headers: HEADERS },
    );
  }
  if (failures >= MAX_FAILURES_PER_MINUTE) {
    return NextResponse.json(
      { error: "Too many wrong attempts. Wait a minute and try again." },
      { status: 429, headers: { ...HEADERS, "Retry-After": "60" } },
    );
  }

  const body = (await request.json().catch(() => null)) as { password?: unknown } | null;
  const input = typeof body?.password === "string" ? body.password.slice(0, 200) : "";

  if (!input || !checkPassword(input)) {
    await recordFailure(hash);
    // A short pause makes guessing slower still.
    await new Promise((r) => setTimeout(r, 800));
    return NextResponse.json({ error: "Wrong password." }, { status: 401, headers: HEADERS });
  }

  const res = NextResponse.json({ ok: true }, { headers: HEADERS });
  res.cookies.set(MEDIA_COOKIE, createSessionToken(), { ...sessionCookieOptions, maxAge: SESSION_SECONDS });
  return res;
}

/** DELETE /api/media/session: sign out. */
export async function DELETE() {
  const res = NextResponse.json({ ok: true }, { headers: HEADERS });
  res.cookies.set(MEDIA_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
  return res;
}
