import { NextResponse } from "next/server";
import type { GridTrack } from "@/lib/shuffle-grid";

export const dynamic = "force-dynamic";

type ItunesResult = {
  trackId?: number;
  trackName?: string;
  artistName?: string;
  collectionName?: string;
  releaseDate?: string;
  primaryGenreName?: string;
  trackTimeMillis?: number;
  trackExplicitness?: string;
  artworkUrl100?: string;
  previewUrl?: string;
  trackNumber?: number;
  trackCount?: number;
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") ?? "").trim();

  if (query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    const url = new URL("https://itunes.apple.com/search");
    url.searchParams.set("term", query);
    url.searchParams.set("media", "music");
    url.searchParams.set("entity", "song");
    url.searchParams.set("limit", "10");

    const response = await fetch(url.toString(), {
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      return NextResponse.json({ results: [], error: "Search unavailable right now." }, { status: 502 });
    }

    const data = (await response.json()) as { results?: ItunesResult[] };
    const results: GridTrack[] = (data.results ?? [])
      .filter((item): item is ItunesResult & { trackId: number; trackName: string; artistName: string } =>
        Boolean(item.trackId && item.trackName && item.artistName),
      )
      .map((item) => {
        const yearMatch = /^(\d{4})/.exec(item.releaseDate ?? "");
        const year = yearMatch ? Number(yearMatch[1]) : 0;
        return {
          id: String(item.trackId),
          title: item.trackName,
          artist: item.artistName,
          album: item.collectionName ?? "",
          year,
          genre: item.primaryGenreName ?? "",
          durationMs: item.trackTimeMillis ?? 0,
          explicit: item.trackExplicitness === "explicit",
          artworkUrl: item.artworkUrl100 ?? "",
          trackNumber: typeof item.trackNumber === "number" ? item.trackNumber : undefined,
          trackCount: typeof item.trackCount === "number" ? item.trackCount : undefined,
          releaseDate: item.releaseDate ?? undefined,
          previewUrl: item.previewUrl ?? null,
        };
      });

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ results: [], error: "Search failed." }, { status: 500 });
  }
}
