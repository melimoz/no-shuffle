import raw from "@/data/melissa-playlists.json";
import type { FeedEntry } from "./content";
import { trackHref, type CatalogTrack } from "./tracks";

type RawTrack = { rank: number; title: string; artist: string; uri: string };

type RawList = {
  id: string;
  url: string;
  embed_url: string;
  title: string;
  subtitle: string;
  track_count: number;
  tracks: RawTrack[];
};

export type CatalogPiece = {
  key: string;
  slug: string;
  path: string;
  kind: "listicle" | "playlist";
  title: string;
  subtitle: string;
  dek: string;
  date: string;
  stamp: string;
  paragraphs: string[];
  pull: string;
  id: string;
  url: string;
  embedUrl: string;
  trackCount: number;
  tracks: CatalogTrack[];
};

type Lock = {
  id: string;
  count: number;
  title: string;
  embed: string;
  url: string;
  first: { title: string; artist: string };
  last: { title: string; artist: string };
};

const LOCK: Record<string, Lock> = {
  best_of_2026: {
    id: "0sy743w8e5mub96JaNjgtT",
    count: 46,
    title: "Best of 2026 So Far",
    embed: "https://open.spotify.com/embed/playlist/0sy743w8e5mub96JaNjgtT",
    url: "https://open.spotify.com/playlist/0sy743w8e5mub96JaNjgtT",
    first: { title: "Dance With Me", artist: "Grace Ives" },
    last: { title: "AAAHHH!!!", artist: "Rachel Chinouriri" },
  },
  best_of_2025: {
    id: "4T7Cn8lZto16XfSpVfa9fF",
    count: 50,
    title: "Best of 2025",
    embed: "https://open.spotify.com/embed/playlist/4T7Cn8lZto16XfSpVfa9fF",
    url: "https://open.spotify.com/playlist/4T7Cn8lZto16XfSpVfa9fF",
    first: { title: "Wound Up Here (By Holdin On)", artist: "Wednesday" },
    last: { title: "Run", artist: "Fine" },
  },
  best_of_2024: {
    id: "68FYkWqZs64n1JfJm8R0Yd",
    count: 50,
    title: "Best of 2024",
    embed: "https://open.spotify.com/embed/playlist/68FYkWqZs64n1JfJm8R0Yd",
    url: "https://open.spotify.com/playlist/68FYkWqZs64n1JfJm8R0Yd",
    first: { title: "Sympathy is a knife", artist: "Charli xcx" },
    last: { title: "ROCKMAN", artist: "Mk.gee" },
  },
  featured_playlist: {
    id: "0M642Rk8hG3kmAlANJSdYl",
    count: 80,
    title: "Indie Remix",
    embed: "https://open.spotify.com/embed/playlist/0M642Rk8hG3kmAlANJSdYl",
    url: "https://open.spotify.com/playlist/0M642Rk8hG3kmAlANJSdYl",
    first: { title: "Inept Apollo (Tom Sharkett Remix)", artist: "Nation of Language, Tom Sharkett" },
    last: { title: "New Song - Soulwax Remix", artist: "Warpaint, Soulwax" },
  },
  playlist_article_2: {
    id: "2UX8mI3m0nng2YXARy2NYU",
    count: 59,
    title: "Turn Up",
    embed: "https://open.spotify.com/embed/playlist/2UX8mI3m0nng2YXARy2NYU",
    url: "https://open.spotify.com/playlist/2UX8mI3m0nng2YXARy2NYU",
    first: { title: "212", artist: "Azealia Banks, Lazy Jay" },
    last: { title: "Jumanji", artist: "Azealia Banks" },
  },
};

const SOURCE = raw as Record<string, RawList>;

function at(tracks: CatalogTrack[], rank: number) {
  const track = tracks[rank - 1];
  if (!track || track.rank !== rank) throw new Error(`Missing rank ${rank}`);
  return track;
}

function titled(track: CatalogTrack) {
  return `${track.artist}, “${track.title}”`;
}

function artists(tracks: CatalogTrack[], from: number, to: number) {
  const names: string[] = [];
  for (let rank = from; rank <= to; rank += 1) names.push(at(tracks, rank).artist);
  return names.join(", ");
}

function loadTracks(list: RawList, lock: Lock): CatalogTrack[] {
  if (list.tracks.length !== list.track_count || list.track_count !== lock.count) {
    throw new Error(`${lock.title} track count does not match the file`);
  }
  return list.tracks.map((track, index) => {
    if (track.rank !== index + 1) throw new Error(`${lock.title} rank ${track.rank} is out of order`);
    if (!track.title.trim() || !track.artist.trim()) throw new Error(`${lock.title} has a blank track`);
    const href = trackHref(track.uri);
    return { rank: track.rank, title: track.title, artist: track.artist, uri: track.uri, href };
  });
}

function assertEnds(tracks: CatalogTrack[], lock: Lock) {
  const first = at(tracks, 1);
  const last = at(tracks, lock.count);
  if (first.title !== lock.first.title || first.artist !== lock.first.artist) {
    throw new Error(`${lock.title} does not open on the expected song`);
  }
  if (last.title !== lock.last.title || last.artist !== lock.last.artist) {
    throw new Error(`${lock.title} does not end on the expected song`);
  }
}

function base(key: string, kind: "listicle" | "playlist", slug: string, date: string, stamp: string) {
  const lock = LOCK[key];
  const list = SOURCE[key];
  if (!lock || !list) throw new Error(`Missing catalog entry ${key}`);
  if (list.id !== lock.id || list.title !== lock.title || list.embed_url !== lock.embed || list.url !== lock.url) {
    throw new Error(`${key} does not match the Spotify playlist on file`);
  }
  if (list.subtitle !== "Melissa Coleman Shain") throw new Error(`${key} subtitle changed`);
  const tracks = loadTracks(list, lock);
  assertEnds(tracks, lock);
  const path = kind === "listicle" ? `/listicles/${slug}` : `/playlists/${slug}`;
  return { key, slug, path, kind, title: list.title, subtitle: list.subtitle, date, stamp, id: list.id, url: list.url, embedUrl: list.embed_url, trackCount: list.track_count, tracks };
}

function bestOf2026(): CatalogPiece {
  const piece = base("best_of_2026", "listicle", "best-of-2026-so-far", "2026-12-18", "2026");
  const one = at(piece.tracks, 1);
  return {
    ...piece,
    dek: `${piece.trackCount} songs, ranked, from a year that is still going. Number one is ${titled(one)}.`,
    pull: "A year-so-far list should lead with the song you actually replay.",
    paragraphs: [
      `This is a ranking. ${titled(one)} is number one because it is the song I start over the second it ends. A year-so-far list should lead with the song you actually replay. The rest of the top ten, in order: ${artists(piece.tracks, 2, 10)}. Guitars, pop, and a few records that refuse a single adjective. I did not revive this blog to file a year under one word.`,
      `The other ${piece.trackCount - 10} are on the list because I wanted them in the stack. Eleven still counts. ${piece.trackCount} still counts. The player is the playlist. The ranking under it is the same order, every track, clickable. The top ten is lit up. The whole thing is on the table if you came to argue.`,
    ],
  };
}

function bestOf2025(): CatalogPiece {
  const piece = base("best_of_2025", "listicle", "best-of-2025", "2025-12-16", "2025");
  const one = at(piece.tracks, 1);
  return {
    ...piece,
    dek: `${piece.trackCount} songs from the year, ranked. Number one is ${titled(one)}.`,
    pull: "A year-end list gets to hold the whole year in one conversation.",
    paragraphs: [
      `${titled(one)} is number one. It sounds like a room that has already decided how loud it is going to be, and 2025 kept handing me songs with that kind of nerve. Right behind it: ${artists(piece.tracks, 2, 10)}. A year-end list gets to hold all of that in one conversation.`,
      `${piece.trackCount} tracks, one through ${piece.trackCount}, my order. Scroll it, search it, or press play and let the embed do the hosting. If something at the bottom should have been number four, bring the song title when you complain.`,
    ],
  };
}

function bestOf2024(): CatalogPiece {
  const piece = base("best_of_2024", "listicle", "best-of-2024", "2024-12-18", "2024");
  const one = at(piece.tracks, 1);
  return {
    ...piece,
    dek: `${piece.trackCount} songs, ranked. Number one is ${titled(one)}.`,
    pull: "The lane was the songs I played again.",
    paragraphs: [
      `${titled(one)} is the song at number one. 2024 had a lot of shiny objects, and this is the one I kept putting back on. The rest of the top ten: ${artists(piece.tracks, 2, 10)}. The sequence holds a grudge and a chorus in the same hour. The lane was the songs I played again.`,
      `The list runs to ${piece.trackCount} because the year did. Same order as the Spotify playlist, ranked on purpose. Number ${piece.trackCount} made the sheet.`,
    ],
  };
}

function indieRemix(): CatalogPiece {
  const piece = base("featured_playlist", "playlist", "indie-remix", "2026-11-02", "MIX");
  const one = at(piece.tracks, 1);
  const two = at(piece.tracks, 2);
  const gossip = at(piece.tracks, 9);
  return {
    ...piece,
    dek: `${piece.trackCount} tracks. It opens with ${titled(one)}, and it stays nosy about what a song can do in someone else’s hands.`,
    pull: "A remix has to answer the song.",
    paragraphs: [
      `I like a remix when it has a point of view. ${titled(one)} is a come-in, the-lights-are-already-low way to open a stack of ${piece.trackCount}. ${titled(two)} is right behind it, a song from the old blogroll with someone else’s hands on the drums.`,
      `${titled(gossip)} is the thesis, sitting at number nine. You can know a song by heart and still want the night edit. I am not going to flatten ${piece.trackCount} tracks into a paragraph and call it curation. The order below is the playlist. Press play.`,
    ],
  };
}

function turnUp(): CatalogPiece {
  const piece = base("playlist_article_2", "playlist", "turn-up", "2026-10-21", "UP");
  const one = at(piece.tracks, 1);
  const over = at(piece.tracks, 5);
  const floor = at(piece.tracks, 6);
  return {
    ...piece,
    dek: `${piece.trackCount} songs for when the room should be louder. Number one is ${titled(one)}.`,
    pull: "Turn Up is for the part of the night when talking is optional.",
    paragraphs: [
      `Some playlists are for the bus window. Turn Up is for the part of the night when talking is optional. It starts where it should: ${titled(one)}, a song that still walks into a room like it paid for the room. Then ${artists(piece.tracks, 2, 4)}, and Hot Chip twice, because ${titled(over)} and ${titled(floor)} are two different sentences.`,
      `The top of the list keeps going with ${artists(piece.tracks, 7, 12)}. A dance floor with a blogroll’s memory. ${piece.trackCount} tracks, my sequence, all of them under the player. I ranked the entrance. The rest is the party.`,
    ],
  };
}

export const LISTICLES: CatalogPiece[] = [bestOf2026(), bestOf2025(), bestOf2024()];
export const PLAYLIST_PIECES: CatalogPiece[] = [indieRemix(), turnUp()];
export const BEST_OF_2026 = LISTICLES[0];

export const LISTICLE_FEED: FeedEntry[] = LISTICLES.map((piece) => ({
  slug: piece.slug,
  href: piece.path,
  title: piece.title,
  dek: piece.dek,
  category: "listicles",
  date: piece.date,
  artist: piece.tracks[0].artist,
  work: piece.tracks[0].title,
  rating: { dubs: null, stamp: piece.stamp },
}));

export function getListicle(slug: string) {
  return LISTICLES.find((piece) => piece.slug === slug) ?? null;
}

export function getPlaylistPiece(slug: string) {
  return PLAYLIST_PIECES.find((piece) => piece.slug === slug) ?? null;
}

export function pieceNeighbors(pieces: CatalogPiece[], slug: string) {
  const index = pieces.findIndex((piece) => piece.slug === slug);
  return {
    newer: pieces[index - 1] ?? null,
    older: pieces[index + 1] ?? null,
  };
}
