export type CatalogTrack = {
  rank: number;
  title: string;
  artist: string;
  album?: string;
  uri: string;
  href: string;
  durationMs?: number;
};

export function trackHref(uri: string) {
  const match = /^spotify:track:([A-Za-z0-9]+)$/.exec(uri);
  if (!match) throw new Error("A catalog track URI is not a Spotify track");
  return `https://open.spotify.com/track/${match[1]}`;
}

export function totalRuntime(tracks: CatalogTrack[], expectedCount?: number): string | null {
  if (!tracks.length) return null;
  if (expectedCount && expectedCount > tracks.length && tracks.length >= 100) return null;
  let totalMs = 0;
  let withDuration = 0;
  for (const track of tracks) {
    if (typeof track.durationMs === "number" && Number.isFinite(track.durationMs) && track.durationMs > 0) {
      totalMs += track.durationMs;
      withDuration += 1;
    }
  }
  if (withDuration === 0 || withDuration < Math.ceil(tracks.length * 0.9)) return null;
  const totalMinutes = Math.round(totalMs / 60000);
  if (totalMinutes < 1) return "< 1 min";
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} min`;
  if (minutes === 0) return `${hours} hr`;
  return `${hours} hr ${minutes} min`;
}
