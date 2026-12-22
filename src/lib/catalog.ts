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

export type KeyTrackNote = {
  /** 1-based track number matching the Spotify sequence (e.g. 1, 10, 16) */
  position: number;
  note: string;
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
  keyTracks?: KeyTrackNote[];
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
    dek: `${piece.trackCount} songs, ranked top to bottom, led by ${titled(one)}.`,
    pull: "If I don’t restart it, it doesn’t get number one.",
    paragraphs: [
      `${titled(one)} holds number one because I hit restart before the next track even has a chance. Behind her in the top ten: ${artists(piece.tracks, 2, 10)}, jumping between loud guitars and pop without picking a lane.`,
      `The full run stretches to ${piece.trackCount} songs, sequenced in the exact order I actually listen to them. Think something at 40 belongs higher, or I missed a big one? [Send it in](/submit).`,
    ],
  };
}

function bestOf2025(): CatalogPiece {
  const piece = base("best_of_2025", "listicle", "best-of-2025", "2025-12-16", "2025");
  const one = at(piece.tracks, 1);
  return {
    ...piece,
    dek: `${piece.trackCount} songs from 2025, locked in with ${titled(one)} at the top.`,
    pull: "This one is closed. I promised to leave it alone.",
    paragraphs: [
      `${titled(one)} took 2025 because it gets loud without losing the song. Behind it in the top ten: ${artists(piece.tracks, 2, 10)}.`,
      `All ${piece.trackCount} tracks are locked in order below. Search for a favorite, press play from the top, or jump straight to the deep cuts in the back half.`,
    ],
  };
}

function bestOf2024(): CatalogPiece {
  const piece = base("best_of_2024", "listicle", "best-of-2024", "2024-12-18", "2024");
  const one = at(piece.tracks, 1);
  return {
    ...piece,
    dek: `${piece.trackCount} songs from 2024, opening with ${titled(one)}.`,
    pull: "I ranked the songs I played again. That’s the method.",
    paragraphs: [
      `2024 had plenty of glossy pop moments, and ${titled(one)} is the one that actually survived every drive and every mood. Trailing right behind her in the top ten: ${artists(piece.tracks, 2, 10)}.`,
      `Fifty songs, and it holds up past track fifteen.`,
    ],
  };
}

function bestOf2023(): CatalogPiece {
  const piece = base("best_of_2023", "listicle", "best-of-2023", "2023-12-18", "2023");
  const one = at(piece.tracks, 1);
  const last = at(piece.tracks, piece.trackCount);
  return {
    ...piece,
    dek: `${piece.trackCount} songs from 2023, kicked off by ${titled(one)}.`,
    pull: "Loud guitars up top, bruised torch songs right underneath.",
    paragraphs: [
      `${titled(one)} opens 2023 at full volume, followed closely by Youth Lagoon, Yazmin Lacey, and Lana Del Rey at four. After that it jumps through ${artists(piece.tracks, 5, 10)}.`,
      `It runs fifty tracks wide all the way down to ${titled(last)} at the close.`,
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
    dek: `${piece.trackCount} songs from an oversized music year, pairing ${titled(one)} with Beyoncé right behind it.`,
    pull: "I was not done at forty, so the list is sixty-seven.",
    paragraphs: [
      `Opening a year with ${titled(one)} and sliding straight into ${titled(two)} says pretty much everything about how 2022 sounded in my headphones. Rounding out the top ten: ${artists(piece.tracks, 3, 10)}, including an early Grace Ives cut a few years before “Dance With Me.”`,
      `I couldn’t cut this one down to fifty, so all ${piece.trackCount} tracks stayed, ending on ${titled(last)}.`,
    ],
  };
}

function bestOf2021(): CatalogPiece {
  const piece = base("best_of_2021", "listicle", "best-of-2021", "2021-12-18", "2021");
  const one = at(piece.tracks, 1);
  const last = at(piece.tracks, piece.trackCount);
  return {
    ...piece,
    dek: `${piece.trackCount} songs from 2021, led by ${titled(one)} when it was everywhere and still sharp.`,
    pull: "Chaise Longue first. Then everything else that woke the year back up.",
    paragraphs: [
      `${titled(one)} felt like the exact jolt 2021 needed, and right behind Wet Leg sit Fake Fruit, Mannequin Pussy, Japanese Breakfast, and Crumb, followed by ${artists(piece.tracks, 6, 10)}.`,
      `Sharp guitars, big choruses, and a few dreamy detours (The Marías show up at twenty-two) all the way through to ${titled(last)}.`,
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
    dek: `${piece.trackCount} songs from a year spent indoors, anchored by ${titled(one)}.`,
    pull: "What actually kept me company while the walls stayed put.",
    paragraphs: [
      `No record defined 2020 quite like Fetch the Bolt Cutters, so ${titled(one)} takes number one with ${titled(two)} right underneath. The rest of the top ten brings together ${artists(piece.tracks, 3, 10)}.`,
      `Fifty tracks that carried a strange, quiet year from spring all the way to ${titled(last)}.`,
    ],
  };
}

function bestOf2018(): CatalogPiece {
  const piece = base("best_of_2018", "listicle", "best-of-2018", "2018-12-18", "2018");
  const one = at(piece.tracks, 1);
  const last = at(piece.tracks, piece.trackCount);
  return {
    ...piece,
    dek: `${piece.trackCount} songs from 2018, opening with ${titled(one)} and a double dose of Mitski.`,
    pull: "Speedy Ortiz up front, guitars and grooves all the way down.",
    paragraphs: [
      `${titled(one)} kicks off the oldest year in the Best Of drawer, trailed immediately by Jay Som, SALES, and The Internet, with ${artists(piece.tracks, 5, 10)} filling out the top ten.`,
      `Thirty-nine tracks that still hold up nearly a decade later, closing out on ${titled(last)}.`,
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
    dek: `${piece.trackCount} late-2000s indie blog classics from the BIRP years, opening with ${titled(one)}.`,
    pull: "BIRP was the playlist that showed up like clockwork when the month flipped.",
    paragraphs: [
      `If you were trading MP3s in the late 2000s and early 2010s, you knew Blalock’s Indie Rock Playlist. Vintage BIRP pulls together the songs from that era I still reach for, starting with ${titled(one)}, ${titled(second)}, Surfer Blood, and ${titled(fourth)}.`,
      `Dig deeper and you hit ${titled(beirut)}, ${titled(viceroy)}, and ${titled(radar)}, before closing on ${titled(last)}. Pure indie-blog muscle memory.`,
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
    dek: `${piece.trackCount} remixes that actually transform the original, opening with ${titled(one)}.`,
    pull: "A remix has to answer the song. Otherwise it’s just the song, longer.",
    paragraphs: [
      `I love a remix with an opinion. ${titled(one)} sets the tone with the lights already low, and ${titled(two)} jumps right in after it: an old favorite pulled apart and rewired by somebody else’s hands.`,
      `${titled(gossip)} at number nine is the exact thesis statement for the whole ${piece.trackCount}-track run. Even when you know a song by heart, sometimes you want the midnight version.`,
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
    dek: `${piece.trackCount} songs for when the room needs to get louder, kicking off with ${titled(one)}.`,
    pull: "Turn Up is for the part of the night when talking is optional.",
    paragraphs: [
      `Some playlists are for staring out a bus window; Turn Up is the exact opposite. It opens where it should with ${titled(one)}, rolls through ${artists(piece.tracks, 2, 4)}, and gives Hot Chip two slots because ${titled(over)} and ${titled(floor)} hit completely different nerves.`,
      `Keep going and you hit ${artists(piece.tracks, 7, 12)}: a dance floor with a long blog-era memory. I fussed over the opening sequence. The rest is you, dancing, hopefully not the sneeze-jump. (That’s a 7th grade story. It’s in the archive.)`,
    ],
  };
}

function archiveListicle(year: "2011" | "2012", id: string): CatalogPiece {
  return {
    key: `best_of_${year}`,
    slug: `best-of-${year}`,
    path: `/listicles/best-of-${year}`,
    kind: "listicle",
    title: `Best of ${year}`,
    subtitle: AUTHOR,
    dek: `Archive-era year list from ${year}, pulled straight from Spotify.`,
    date: `${year}-12-18`,
    stamp: year,
    id,
    url: `https://open.spotify.com/playlist/${id}`,
    embedUrl: `https://open.spotify.com/embed/playlist/${id}`,
    trackCount: 0,
    tracks: [],
    pull: `Straight from the ${year} archive, left as I made it.`,
    paragraphs: [
      `This one is from ${year}, right around the original blog era. It sits here alongside the newer year lists so you can hear what was on repeat back then.`,
      `The Spotify embed has the full playlist in order, and the tracklist below syncs automatically from Spotify.`,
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
  archiveListicle("2012", "7HnoCOSbATitWKWT3gNmur"),
  archiveListicle("2011", "2bPr0OKTXAo3bvRPTP7yWE"),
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
  artist: piece.tracks[0]?.artist ?? "",
  work: piece.tracks[0]?.title ?? "",
  rating: { verdict: "ON REPEAT", skips: null },
  cover: piece.cover ?? coverFromUri(piece.tracks[0]?.uri),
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
