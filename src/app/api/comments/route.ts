import { NextResponse } from "next/server";
import { addComment, commentTarget, listComments } from "@/lib/comments";
import { clientKey, rateLimited, rejectCrossSite } from "@/lib/http";
import { readJson } from "@/lib/read-json";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (rateLimited(`comments-read:${clientKey(request)}`, 80)) {
    return NextResponse.json({ error: "Too many requests. Give it a minute." }, { status: 429 });
  }
  const target = new URL(request.url).searchParams.get("target") ?? "";
  const place = await commentTarget(target);
  if (!place) return NextResponse.json({ error: "That page isn’t open for comments." }, { status: 404 });
  return NextResponse.json({ comments: await listComments(target), verdicts: place.verdicts });
}

export async function POST(request: Request) {
  if (rejectCrossSite(request)) {
    return NextResponse.json({ error: "That comment came from outside the zine." }, { status: 403 });
  }
  if (rateLimited(`comments:${clientKey(request)}`, 5)) {
    return NextResponse.json({ error: "Too many comments from here. Try again in a minute." }, { status: 429 });
  }
  const payload = (await readJson(request)) as {
    target?: unknown;
    name?: unknown;
    body?: unknown;
    verdict?: unknown;
    company?: unknown;
  } | null;
  const target = typeof payload?.target === "string" ? payload.target : "";
  if (typeof payload?.company === "string" && payload.company.trim()) {
    const place = await commentTarget(target);
    if (!place) return NextResponse.json({ error: "That page isn’t open for comments." }, { status: 404 });
    return NextResponse.json({ ok: true, comments: await listComments(target) });
  }
  const saved = await addComment({
    target,
    name: payload?.name,
    body: payload?.body,
    verdict: payload?.verdict,
  });
  if ("error" in saved) return NextResponse.json({ error: saved.error }, { status: saved.status });
  return NextResponse.json({ ok: true, comments: saved.comments });
}
