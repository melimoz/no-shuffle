import { NextResponse } from "next/server";
import { fetchSpotifyPlaylistTracks } from "@/lib/spotify-playlist";
import { readStudioCookie, sessionValid, studioPassword } from "@/lib/studio-auth";
import { spotifyPlaylistFrom } from "@/lib/studio-store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!studioPassword()) {
    return NextResponse.json({ error: "Set STUDIO_PASSWORD in App Secrets before editing." }, { status: 503 });
  }
  const signedIn = await sessionValid(readStudioCookie(request.headers.get("cookie")));
  if (!signedIn) return NextResponse.json({ error: "Sign in again." }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const rawUrl = (searchParams.get("url") ?? "").trim();
  const parsed = spotifyPlaylistFrom(rawUrl);
  if (!parsed?.id) {
    return NextResponse.json({ error: "Paste a valid Spotify playlist link first." }, { status: 400 });
  }

  const synced = await fetchSpotifyPlaylistTracks(parsed.id, { forceRefresh: true });
  if (!synced || synced.tracks.length === 0) {
    return NextResponse.json(
      { error: "Could not read tracks from that Spotify playlist. Make sure the playlist is public." },
      { status: 404 },
    );
  }

  return NextResponse.json({
    ok: true,
    tracks: synced.tracks,
    trackCount: synced.tracks.length,
    cover: synced.cover,
    title: synced.title,
  });
}
