import { NextResponse } from "next/server";
import { readStudioCookie, sessionValid, studioPassword } from "@/lib/studio-auth";
import { docIdOk, listRevisions } from "@/lib/studio-store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!studioPassword()) {
    return NextResponse.json({ error: "Set STUDIO_PASSWORD in App Secrets before editing." }, { status: 503 });
  }
  const ok = await sessionValid(readStudioCookie(request.headers.get("cookie")));
  if (!ok) return NextResponse.json({ error: "Sign in again." }, { status: 401 });

  const id = new URL(request.url).searchParams.get("id") ?? "";
  if (!docIdOk(id)) return NextResponse.json({ revisions: [] });
  const revisions = await listRevisions(id);
  return NextResponse.json({ revisions }, { headers: { "cache-control": "no-store" } });
}
