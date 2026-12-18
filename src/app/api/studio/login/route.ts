import { NextResponse } from "next/server";
import { clientKey, rateLimited, rejectCrossSite } from "@/lib/http";
import { passwordMatches, signSession, studioCookie, studioPassword } from "@/lib/studio-auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!studioPassword()) {
    return NextResponse.json({ error: "Set STUDIO_PASSWORD in App Secrets before signing in." }, { status: 503 });
  }
  if (rejectCrossSite(request)) {
    return NextResponse.json({ error: "Cross-site request refused." }, { status: 403 });
  }
  if (rateLimited(`studio-login:${clientKey(request)}`, 8)) {
    return NextResponse.json({ error: "Too many tries. Give it ten minutes." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as { password?: unknown } | null;
  const password = typeof body?.password === "string" ? body.password : "";
  if (!password || !passwordMatches(password, studioPassword())) {
    return NextResponse.json({ error: "That password didn’t open the door." }, { status: 401 });
  }
  const response = NextResponse.json({ ok: true });
  response.headers.set("set-cookie", studioCookie(await signSession(), request));
  response.headers.set("cache-control", "no-store");
  return response;
}
