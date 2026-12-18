import { NextResponse } from "next/server";
import { clientAddress, rateLimited, rejectCrossSite } from "@/lib/http";
import { readJson } from "@/lib/read-json";
import { moderateSubmission } from "@/lib/submissions";
import { readStudioCookie, sessionValid, studioPassword } from "@/lib/studio-auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!studioPassword()) {
    return NextResponse.json({ error: "Set STUDIO_PASSWORD in App Secrets before editing." }, { status: 503 });
  }
  if (rejectCrossSite(request)) {
    return NextResponse.json({ error: "Cross-site request refused." }, { status: 403 });
  }
  const ok = await sessionValid(readStudioCookie(request.headers.get("cookie")));
  if (!ok) return NextResponse.json({ error: "Sign in again." }, { status: 401 });
  if (rateLimited(`studio-submissions:${clientAddress(request)}`, 40)) {
    return NextResponse.json({ error: "Too many tries. Give it a minute." }, { status: 429 });
  }
  const payload = (await readJson(request, 2000)) as { kind?: unknown; id?: unknown; action?: unknown } | null;
  if (!payload) return NextResponse.json({ error: "That request is too long or unreadable." }, { status: 413 });
  const saved = await moderateSubmission(payload);
  if ("error" in saved) return NextResponse.json({ error: saved.error }, { status: saved.status });
  return NextResponse.json(saved);
}
