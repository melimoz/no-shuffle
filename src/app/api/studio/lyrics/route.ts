import { NextResponse } from "next/server";
import { rateLimited, rejectCrossSite, clientKey } from "@/lib/http";
import { parseLyricInput } from "@/lib/lyric-types";
import { createLyric, deleteLyric, listLyrics, updateLyric } from "@/lib/lyrics";
import { readStudioCookie, sessionValid, studioPassword } from "@/lib/studio-auth";

export const dynamic = "force-dynamic";

const ID_OK = /^lyr_[A-Za-z0-9_-]{8,40}$/;

async function gate(request: Request) {
  if (!studioPassword()) {
    return NextResponse.json({ error: "Set STUDIO_PASSWORD in App Secrets before editing." }, { status: 503 });
  }
  if (rejectCrossSite(request)) {
    return NextResponse.json({ error: "Cross-site request refused." }, { status: 403 });
  }
  const ok = await sessionValid(readStudioCookie(request.headers.get("cookie")));
  if (!ok) return NextResponse.json({ error: "Sign in again." }, { status: 401 });
  if (rateLimited(`studio-lyrics:${clientKey(request)}`, 40)) {
    return NextResponse.json({ error: "Too many saves. Give it a minute." }, { status: 429 });
  }
  return null;
}

export async function POST(request: Request) {
  const denied = await gate(request);
  if (denied) return denied;
  const parsed = parseLyricInput(await request.json().catch(() => null));
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  try {
    await createLyric(parsed.value);
  } catch (error) {
    const full = error instanceof Error && error.message === "The lyric bank is full.";
    return NextResponse.json({ error: full ? "The lyric bank is full." : "Couldn’t save that line." }, { status: 400 });
  }
  return NextResponse.json({ lyrics: await listLyrics() });
}

export async function PATCH(request: Request) {
  const denied = await gate(request);
  if (denied) return denied;
  const payload = (await request.json().catch(() => null)) as { id?: unknown } | null;
  const id = typeof payload?.id === "string" ? payload.id : "";
  if (!ID_OK.test(id)) return NextResponse.json({ error: "That line isn’t in the bank." }, { status: 400 });
  const parsed = parseLyricInput(payload);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const saved = await updateLyric(id, parsed.value);
  if (!saved) return NextResponse.json({ error: "That line isn’t in the bank." }, { status: 404 });
  return NextResponse.json({ lyrics: await listLyrics() });
}

export async function DELETE(request: Request) {
  const denied = await gate(request);
  if (denied) return denied;
  const payload = (await request.json().catch(() => null)) as { id?: unknown } | null;
  const id = typeof payload?.id === "string" ? payload.id : "";
  if (!ID_OK.test(id)) return NextResponse.json({ error: "That line isn’t in the bank." }, { status: 400 });
  const removed = await deleteLyric(id);
  if (!removed) return NextResponse.json({ error: "That line isn’t in the bank." }, { status: 404 });
  return NextResponse.json({ lyrics: await listLyrics() });
}
