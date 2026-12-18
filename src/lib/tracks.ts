export type CatalogTrack = {
  rank: number;
  title: string;
  artist: string;
  uri: string;
  href: string;
};

export function trackHref(uri: string) {
  const match = /^spotify:track:([A-Za-z0-9]+)$/.exec(uri);
  if (!match) throw new Error("A catalog track URI is not a Spotify track");
  return `https://open.spotify.com/track/${match[1]}`;
}
