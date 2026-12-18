import raw from "@/data/melissa-playlists.json";
import { coverFromUri } from "./artwork";
import { AUTHOR } from "./author";
import type { FeedEntry } from "./content";
import type { ServiceLink } from "./embeds";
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
  cover?: string;
  appleUrl?: string;
  apple?: ServiceLink | null;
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
  best_of_2023: {
    id: "3KCZkXezNj3pDHtx1DTfS1",
    count: 50,
    title: "Best of 2023",
    embed: "https://open.spotify.com/embed/playlist/3KCZkXezNj3pDHtx1DTfS1",
    url: "https://open.spotify.com/playlist/3KCZkXezNj3pDHtx1DTfS1",
    first: { title: "How Will I Know", artist: "Bully" },
    last: { title: "Stone Killer", artist: "26fix" },
  },
  best_of_2022: {
    id: "2g3hMHLmml1pCEGxxivjvb",
    count: 67,
    title: "Best of 2022",
    embed: "https://open.spotify.com/embed/playlist/2g3hMHLmml1pCEGxxivjvb",
    url: "https://open.spotify.com/playlist/2g3hMHLmml1pCEGxxivjvb",
    first: { title: "Simulation Swarm", artist: "Big Thief" },
    last: { title: "Yards / Gardens", artist: "Kate Bollinger" },
  },
  best_of_2021: {
    id: "4qQ8jRTuGoMks93ZzAWgxj",
    count: 55,
    title: "Best of 2021",
    embed: "https://open.spotify.com/embed/playlist/4qQ8jRTuGoMks93ZzAWgxj",
    url: "https://open.spotify.com/playlist/4qQ8jRTuGoMks93ZzAWgxj",
    first: { title: "Chaise Longue", artist: "Wet Leg" },
    last: { title: "Many Times", artist: "Dijon" },
  },
  best_of_2020: {
    id: "5pjtm8hFX9zJi3uxCC5MQm",
    count: 50,
    title: "Best of 2020",
    embed: "https://open.spotify.com/embed/playlist/5pjtm8hFX9zJi3uxCC5MQm",
    url: "https://open.spotify.com/playlist/5pjtm8hFX9zJi3uxCC5MQm",
    first: { title: "Ladies", artist: "Fiona Apple" },
    last: { title: "Dear Stranger", artist: "STRFKR" },
  },
  best_of_2018: {
    id: "7MZNHKTKA65sIY1MDzoMmV",
    count: 39,
    title: "Best of 2018",
    embed: "https://open.spotify.com/embed/playlist/7MZNHKTKA65sIY1MDzoMmV",
    url: "https://open.spotify.com/playlist/7MZNHKTKA65sIY1MDzoMmV",
    first: { title: "I'm Blessed", artist: "Speedy Ortiz" },
    last: { title: "Peach", artist: "Slothrust" },
  },
  vintage_birp: {
    id: "1AMVyYnkOAVUiqwJIPSraw",
    count: 44,
    title: "Vintage BIRP",
    embed: "https://open.spotify.com/embed/playlist/1AMVyYnkOAVUiqwJIPSraw",
    url: "https://open.spotify.com/playlist/1AMVyYnkOAVUiqwJIPSraw",
    first: { title: "Coast of Carolina", artist: "Telekinesis" },
    last: { title: "Little Secrets", artist: "Passion Pit" },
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
  const tracks = loadTracks(list, lock);
  assertEnds(tracks, lock);
  const path = kind === "listicle" ? `/listicles/${slug}` : `/playlists/${slug}`;
  return { key, slug, path, kind, title: list.title, subtitle: AUTHOR, date, stamp, id: list.id, url: list.url, embedUrl: list.embed_url, trackCount: list.track_count, tracks };
}

function bestOf2026(): CatalogPiece {
  const piece = base("best_of_2026", "listicle", "best-of-2026-so-far", "2026-12-18", "2026");
  const one = at(piece.tracks, 1);
  return {
    ...piece,
    dek: `${piece.trackCount} songs, and the year isn’t even done. Number one is ${titled(one)}, because I restart it. Did I miss yours? I probably did. Sorry!`,
    pull: "If I don’t restart it, it doesn’t get number one.",
    paragraphs: [
      `This is a ranking. ${titled(one)} is number one because I hit play again before the next song even has a chance. The rest of the top ten, in the order I actually put them: ${artists(piece.tracks, 2, 10)}. Some of those are guitar songs and some are pop songs, and I’m not going to pretend they belong in one sentence.`,
      `Then there are ${piece.trackCount - 10} more, because I kept going. Eleven still counts. ${piece.trackCount} still counts. The player is the playlist. The list under it is the same order, every track, and you can click them. If your favorite is at 40, that doesn’t mean I forgot it. It means 39 other songs happened to me first. Nominate the song if you disagree, ok?`,
    ],
  };
}

function bestOf2025(): CatalogPiece {
  const piece = base("best_of_2025", "listicle", "best-of-2025", "2025-12-16", "2025");
  const one = at(piece.tracks, 1);
  return {
    ...piece,
    dek: `${piece.trackCount} songs from a year I can finally stop editing. Number one is ${titled(one)}.`,
    pull: "This one is closed. I promised to leave it alone.",
    paragraphs: [
      `${titled(one)} is number one. I kept coming back to how hard it leans in. Right behind it: ${artists(piece.tracks, 2, 10)}. That’s a lot of different songs to love in one year, which is what I wanted the list to do.`,
      `${piece.trackCount} tracks, one through ${piece.trackCount}, my order. Scroll it, search it, or just press play. If something at the bottom should have been number four, tell me the song title. “You forgot a band” is not a note I can use.`,
    ],
  };
}

function bestOf2024(): CatalogPiece {
  const piece = base("best_of_2024", "listicle", "best-of-2024", "2024-12-18", "2024");
  const one = at(piece.tracks, 1);
  return {
    ...piece,
    dek: `${piece.trackCount} songs from 2024. Number one is ${titled(one)}, which I kept putting back on.`,
    pull: "I ranked the songs I played again. That’s the method.",
    paragraphs: [
      `${titled(one)} is number one. 2024 had a lot of shiny objects and I liked plenty of them, but this is the one that survived the car. The rest of the top ten: ${artists(piece.tracks, 2, 10)}. A chorus here, a grudge there. You know how a year actually sounds.`,
      `It runs to ${piece.trackCount} because I didn’t get bored at 15. Same order as the Spotify playlist. Number ${piece.trackCount} made it on purpose.`,
    ],
  };
}

function bestOf2023(): CatalogPiece {
  const piece = base("best_of_2023", "listicle", "best-of-2023", "2023-12-18", "2023");
  const one = at(piece.tracks, 1);
  const last = at(piece.tracks, piece.trackCount);
  return {
    ...piece,
    dek: `${piece.trackCount} songs from 2023. Number one is ${titled(one)}.`,
    pull: "I closed the year on the song I kept putting back on.",
    paragraphs: [
      `${titled(one)} is number one. The next two are Youth Lagoon and Yazmin Lacey, and Lana Del Rey is four. After that the list stops pretending it has one lane: ${artists(piece.tracks, 5, 10)}.`,
      `${piece.trackCount} tracks, same order as the playlist. Number ${piece.trackCount} is ${titled(last)}.`,
    ],
  };
}

function bestOf2022(): CatalogPiece {
  const piece = base("best_of_2022", "listicle", "best-of-2022", "2022-12-18", "2022");
  const one = at(piece.tracks, 1);
  const two = at(piece.tracks, 2);
  const last = at(piece.tracks, piece.trackCount);
  return {
    ...piece,
    dek: `${piece.trackCount} songs. Number one is ${titled(one)}. Beyoncé is number two, on purpose.`,
    pull: "I was not done at forty, so the list is sixty-seven.",
    paragraphs: [
      `${titled(one)} is number one. ${titled(two)} is right under it. The rest of the top ten: ${artists(piece.tracks, 3, 10)}. Grace Ives is in there, a few years before Dance With Me.`,
      `It runs to ${piece.trackCount}. Same order as the Spotify playlist. Number ${piece.trackCount} is ${titled(last)}.`,
    ],
  };
}

function bestOf2021(): CatalogPiece {
  const piece = base("best_of_2021", "listicle", "best-of-2021", "2021-12-18", "2021");
  const one = at(piece.tracks, 1);
  const last = at(piece.tracks, piece.trackCount);
  return {
    ...piece,
    dek: `${piece.trackCount} songs. Number one is ${titled(one)}, which was everywhere that summer and stayed sharp.`,
    pull: "Chaise Longue first. Then the rest of what I played.",
    paragraphs: [
      `${titled(one)} is number one. Fake Fruit is next, then Mannequin Pussy, Japanese Breakfast, and Crumb. The rest of the top ten: ${artists(piece.tracks, 6, 10)}. The Marías are down at twenty-two.`,
      `${piece.trackCount} tracks, my order. Number ${piece.trackCount} is ${titled(last)}.`,
    ],
  };
}

function bestOf2020(): CatalogPiece {
  const piece = base("best_of_2020", "listicle", "best-of-2020", "2020-12-18", "2020");
  const one = at(piece.tracks, 1);
  const two = at(piece.tracks, 2);
  const last = at(piece.tracks, piece.trackCount);
  return {
    ...piece,
    dek: `${piece.trackCount} songs from a year spent inside. Number one is ${titled(one)}.`,
    pull: "I ranked what I actually played while the year stayed in.",
    paragraphs: [
      `${titled(one)} is number one. ${titled(two)} is number two. The rest of the top ten: ${artists(piece.tracks, 3, 10)}.`,
      `Fifty songs, counted through. Number ${piece.trackCount} is ${titled(last)}. The player and the list are the same order.`,
    ],
  };
}

function bestOf2018(): CatalogPiece {
  const piece = base("best_of_2018", "listicle", "best-of-2018", "2018-12-18", "2018");
  const one = at(piece.tracks, 1);
  const last = at(piece.tracks, piece.trackCount);
  return {
    ...piece,
    dek: `${piece.trackCount} songs. Number one is ${titled(one)}. Mitski is on it twice.`,
    pull: "Speedy Ortiz first. Then the rest of what I played.",
    paragraphs: [
      `${titled(one)} is number one. Jay Som, SALES, and The Internet are the next three. The top ten: ${artists(piece.tracks, 2, 10)}.`,
      `${piece.trackCount} tracks. Number ${piece.trackCount} is ${titled(last)}. Same order as the playlist.`,
    ],
  };
}

function vintageBirp(): CatalogPiece {
  const piece = base("vintage_birp", "playlist", "vintage-birp", "2026-12-01", "BIRP");
  const one = at(piece.tracks, 1);
  const second = at(piece.tracks, 2);
  const fourth = at(piece.tracks, 4);
  const beirut = at(piece.tracks, 10);
  const viceroy = at(piece.tracks, 12);
  const radar = at(piece.tracks, 23);
  const last = at(piece.tracks, piece.trackCount);
  return {
    ...piece,
    dek: `${piece.trackCount} songs from the BIRP years. It opens with ${titled(one)}.`,
    pull: "BIRP was the list that showed up when the month changed.",
    paragraphs: [
      `Blalock’s Indie Rock Playlist, BIRP, was a monthly indie list in the late 2000s and early 2010s. People sent it around. Vintage BIRP is my playlist from that world, in the order I still play it. Number one is ${titled(one)}. Then ${titled(second)}, Surfer Blood, and ${titled(fourth)}.`,
      `Further in: ${titled(beirut)}, ${titled(viceroy)}, ${titled(radar)}. It ends on ${titled(last)}. ${piece.trackCount} tracks. The player is the playlist. The list under it is the same order.`,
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
    dek: `${piece.trackCount} tracks. It opens with ${titled(one)}. I like hearing a song I already know get answered by somebody else.`,
    pull: "A remix has to answer the song. Otherwise it’s just the song, longer.",
    paragraphs: [
      `I like a remix when it has an opinion. ${titled(one)} is a nice way to walk into ${piece.trackCount} of them, lights already low. ${titled(two)} is right behind it. That’s an old favorite with someone else’s hands on it, which is either rude or the whole fun. Both, usually.`,
      `${titled(gossip)} is sitting at number nine and it’s the one I point at when someone asks what this playlist is for. You can know a song by heart and still want the night version. I’m not going to summarize all ${piece.trackCount}. The order below is the playlist. Press play.`,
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
      `Some playlists are for staring out a bus window. Turn Up is not that. It starts where it should: ${titled(one)}. Then ${artists(piece.tracks, 2, 4)}. Hot Chip shows up twice, because ${titled(over)} and ${titled(floor)} are two different sentences and I wanted both.`,
      `After that: ${artists(piece.tracks, 7, 12)}. It’s a dance playlist with a long memory. ${piece.trackCount} tracks, my order, all of them under the player. I fussed over the entrance. The rest is you, dancing, hopefully not the sneeze-jump. (That’s a 7th grade story. It’s in the archive.)`,
    ],
  };
}

export const LISTICLES: CatalogPiece[] = [
  bestOf2026(),
  bestOf2025(),
  bestOf2024(),
  bestOf2023(),
  bestOf2022(),
  bestOf2021(),
  bestOf2020(),
  bestOf2018(),
];
export const PLAYLIST_PIECES: CatalogPiece[] = [indieRemix(), turnUp(), vintageBirp()];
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
  rating: { verdict: "ON REPEAT", skips: null },
  cover: coverFromUri(piece.tracks[0].uri),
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
