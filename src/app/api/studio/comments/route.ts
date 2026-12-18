import { NextResponse } from "next/server";
import { deleteComment, listRecentComments } from "@/lib/comments";
import { clientKey, rateLimited, rejectCrossSite } from "@/lib/http";
import { readJson } from "@/lib/read-json";
import { readStudioCookie, sessionValid, studioPassword } from "@/lib/studio-auth";

export const dynamic = "force-dynamic";

async function gate(request: Request) {
  if (!studioPassword()) {
    return NextResponse.json({ error: "Set STUDIO_PASSWORD in App Secrets before editing." }, { status: 503 });
  }
  if (rejectCrossSite(request)) {
    return NextResponse.json({ error: "Cross-site request refused." }, { status: 403 });
  }
  const ok = await sessionValid(readStudioCookie(request.headers.get("cookie")));
  if (!ok) return NextResponse.json({ error: "Sign in again." }, { status: 401 });
  if (rateLimited(`studio-comments:${clientKey(request)}`, 40)) {
    return NextResponse.json({ error: "Too many tries. Give it a minute." }, { status: 429 });
  }
  return null;
}

export async function DELETE(request: Request) {
  const denied = await gate(request);
  if (denied) return denied;
  const payload = (await readJson(request, 2000)) as { id?: unknown } | null;
  const id = typeof payload?.id === "string" ? payload.id : "";
  const removed = await deleteComment(id);
  if (!removed) return NextResponse.json({ error: "That comment isn’t here." }, { status: 404 });
  return NextResponse.json({ comments: await listRecentComments() });
}
