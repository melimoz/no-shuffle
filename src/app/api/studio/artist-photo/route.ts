import { NextResponse } from "next/server";
import { fetchArtistPhotos } from "@/lib/artist-photo";
import { readStudioCookie, sessionValid, studioPassword } from "@/lib/studio-auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!studioPassword()) {
    return NextResponse.json({ error: "Set STUDIO_PASSWORD in App Secrets before editing." }, { status: 503 });
  }
  const signedIn = await sessionValid(readStudioCookie(request.headers.get("cookie")));
  if (!signedIn) return NextResponse.json({ error: "Sign in again." }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const artist = (searchParams.get("artist") ?? "").trim().slice(0, 80);
  if (!artist) {
    return NextResponse.json({ error: "Enter an artist name first." }, { status: 400 });
  }

  const photos = await fetchArtistPhotos(artist, 6);
  return NextResponse.json({ ok: true, artist, photos });
}
