import data from "@/data/artwork.json";

export type LivePhoto = {
  src: string;
  alt: string;
  artist: string;
  photographer: string;
  license: string;
  licenseUrl: string;
  page: string;
};

const covers = data.covers as Record<string, string>;

export function coverFor(spotifyId?: string | null) {
  if (!spotifyId) return null;
  return covers[spotifyId] ?? null;
}

export function coverFromUri(uri?: string | null) {
  const id = uri?.split(":").pop();
  return coverFor(id);
}

export const PHOTOS = data.photos as { home: LivePhoto; about: LivePhoto; essay: LivePhoto };
