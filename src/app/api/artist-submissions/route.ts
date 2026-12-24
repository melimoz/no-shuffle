import { NextResponse } from "next/server";
import { rateLimited, rejectCrossSite, trustedAddress } from "@/lib/http";
import { addArtistSubmission } from "@/lib/submissions";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (rejectCrossSite(request)) {
    return NextResponse.json({ error: "Cross-site request refused." }, { status: 403 });
  }
  if (rateLimited(`artist-sub:${trustedAddress(request)}`, 6)) {
    return NextResponse.json({ error: "Too many submissions. Give it a minute." }, { status: 429 });
  }
  const payload = (await request.json().catch(() => null)) as {
    artist?: unknown;
    title?: unknown;
    link?: unknown;
    releaseDate?: unknown;
    location?: unknown;
    email?: unknown;
    pitch?: unknown;
    company?: unknown;
  } | null;
  if (!payload || typeof payload.company === "string" && payload.company.trim()) {
    return NextResponse.json({ ok: true });
  }
  const result = await addArtistSubmission({
    artist: payload.artist,
    title: payload.title,
    link: payload.link,
    releaseDate: payload.releaseDate,
    location: payload.location,
    email: payload.email,
    pitch: payload.pitch,
  });
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ ok: true });
}
