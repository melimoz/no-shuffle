import { anchorsToMarkdown } from "./rich-text";

export const VIDEO_PLAYLIST_URL = "https://www.youtube.com/playlist?list=PLEx4q7SrmQ9U";

export type MusicVideo = {
  id: string;
  artist: string;
  title: string;
  note: string;
  tag?: string;
};

export const VIDEOS: MusicVideo[] = [
  {
    id: "VVgG5ODNjrY",
    artist: "Grace Ives",
    title: "Stupid Bitches",
    note: "Grace Ives is first because Dance With Me is the song I restart. This is the other one, with the title that dares you. I wanted the face that goes with it.",
  },
  {
    id: "4725lHevbBQ",
    artist: "Grace Ives",
    title: "Trouble",
    note: "Two Grace Ives videos in a row is me being obvious. Trouble is the second one. If you only watch one of hers, watch both and then tell me which one you trust. I already know what I’ll say.",
  },
  {
    id: "Hdx0uQR_Sro",
    artist: "Westside Cowboy",
    title: "Kick Stones (The Boys)",
    note: "Not “Can't See,” which is the runner at number two. This is the other Westside Cowboy, the one with the boys in the title. Same band, different errand. The guitars still won’t sit down.",
  },
  {
    id: "RRI0tuDiyy4",
    artist: "Westside Cowboy",
    title: "Pin Up Boys",
    note: "Another Westside Cowboy, another title that sounds like a dare. Pin Up Boys. I don’t have a speech. I kept it because the riff showed up and I didn’t skip it.",
  },
  {
    id: "uNdeSB80W-c",
    artist: "Fine",
    title: "Sometimes I rush",
    note: "This is also number three on Best of 2026 So Far. The title already apologizes and doesn’t mean it. I ranked the song. The video is just so I can watch the rush happen.",
  },
  {
    id: "pzf2JWCMYes",
    artist: "@",
    title: "I Know You Are (But What Am I Thinking)",
    note: "The artist is a punctuation mark, and the title is a whole argument. It’s number four on the 2026 list. I still think that’s funny, and I still play it. The parentheses are carrying a lot of the joke.",
  },
  {
    id: "RUkIRiSQtK8",
    artist: "@",
    title: "Autosmile",
    note: "@ again, because one video didn’t cover it. Autosmile is a smile you do on purpose, which is already a suspicious and correct song title. I clicked.",
  },
  {
    id: "Zh4t2TaeA38",
    artist: "Tinashe",
    title: "Melatonin",
    note: "Cloud 9 is the Tinashe at number five. This one is Melatonin. The title tells you what the song is for, sleep or the opposite of sleep, and you can hear which one she meant.",
  },
  {
    id: "TZCE6PfaUWA",
    artist: "Slayyyter",
    title: "CRANK",
    note: "The title is in all caps, with three y’s. I put CRANK here because I wanted to see if the video is as loud as the name.",
  },
  {
    id: "rPgaP3SJZKU",
    artist: "Courtney Barnett",
    title: "One Thing At A Time",
    note: "Number eight, from Creature of Habit. The title is the instruction and the joke, and she has always been good at landing both in the same line. The video gets one job: let her say it, then leave it on.",
  },
  {
    id: "g1DiJEEpulE",
    artist: "Aldous Harding",
    title: "Venus in the Zinnia",
    note: "This isn’t Coats, which is the grower I already wrote about. Venus in the Zinnia sounds like a planet and a flower sharing a title. I wanted to see which one she meant.",
  },
  {
    id: "vyKaSM1FJ8w",
    artist: "Aldous Harding",
    title: "One Stop",
    note: "The other Aldous Harding. One Stop. A short title, which is rare for her in my head, and that’s the whole reason I clicked. Coats is the one I come back to. This is the one I didn’t want stuck in a tab.",
  },
  {
    id: "SgF8ugvCbr0",
    artist: "Ratboys",
    title: "Light Night Mountains All That",
    note: "Julia Steiner called it the wormhole jam. It’s almost six minutes, with Chris Walla on piano, and they made a video that uses the whole length. The long title fits.",
  },
  {
    id: "KYUMoL9FrIA",
    artist: "Ratboys",
    title: "Anywhere",
    note: "Ratboys again, the shorter title. Anywhere is what you call the other one after Light Night Mountains All That already used up the long name. I kept both. Obviously.",
  },
  {
    id: "lkA9hWpqNKw",
    artist: "Swapmeet",
    title: "I Know!",
    note: "Last on the video list, exclamation point included, because the song insists. Did I miss the video you wanted? I probably did. Sorry!",
  },
];

export const FAVORITE_VIDEOS: MusicVideo[] = [
  {
    id: "RKcnMxdMYI4",
    artist: "Courtney Barnett",
    title: "Avant Gardener",
    tag: "Live Session",
    note: "Pitchfork filmed her playing Avant Gardener with just the guitar. The garden story is still the lyric I come back to, and this take leaves the words sitting right there.",
  },
  {
    id: "xKdp5uI8AC0",
    artist: "Alt-J",
    title: "NPR Music Tiny Desk Concert",
    tag: "Live Session",
    note: "Alt-J at the NPR Tiny Desk, the whole band squeezed in behind it. I like hearing the harmonies this close, without the album wrapped around them.",
  },
  {
    id: "BiC7fg1O_jc",
    artist: "Lorde",
    title: "The Love Club",
    tag: "Live Session",
    note: "The Love Club, live on KCRW, from before the bigger rooms. She sounds young, and the chorus is already the part I wait for.",
  },
  {
    id: "4EEnpd57Z9E",
    artist: "The xx",
    title: "Crystalised",
    tag: "Live Session",
    note: "Crystalised, live on KEXP. The xx leave a lot of air between the guitar and the vocal, and this room doesn’t fill it in.",
  },
  {
    id: "mTQl1QGKToI",
    artist: "tUnE-yArDs",
    title: "Bizness",
    tag: "Live Session",
    note: "Bizness, live on KEXP. Merrill Garbus builds the loop while you watch, which is why I keep the video and not just the song.",
  },
  {
    id: "i6S__IpVpSQ",
    artist: "Bon Iver",
    title: "For Emma",
    tag: "Live Session",
    note: "For Emma, from the Myspace Transmissions session. Justin Vernon, the falsetto, and almost nothing else in the room. I still put this on when I want it quiet.",
  },
  {
    id: "0v6wsU6R1pM",
    artist: "Tegan & Sara",
    title: "Living Room",
    tag: "Live Session",
    note: "Living Room at the Moog Sound Lab. Tegan and Sara, two voices, a small setup. This is from the years they sat at the top of my Last.fm.",
  },
  {
    id: "PElhV8z7I60",
    artist: "The xx",
    title: "Islands",
    tag: "Archive Era",
    note: "Islands, the official video, shot in black and white. I file this one with the old blog, not with the 2026 list.",
  },
  {
    id: "uQ9iPPfOMvM",
    artist: "Uh Huh Her",
    title: "Not A Love Song",
    tag: "Archive Era",
    note: "Not a Love Song, the official video. Uh Huh Her. I was writing about this band when the blog was The Shizz, so the video stays on this shelf.",
  },
  {
    id: "ETDDGAkXbI8",
    artist: "Courtney Barnett",
    title: "Cannonball",
    tag: "Cover",
    note: "Cannonball, the Breeders song, recorded for The A.V. Club. Courtney Barnett plays the riff a little loose and doesn’t dress it up.",
  },
  {
    id: "YBfHMa37F3Y",
    artist: "St. Vincent",
    title: "Dig a Pony",
    tag: "Cover",
    note: "Dig a Pony, the Beatles song, live at the Great American Music Hall. St. Vincent sings the odd lines like she picked them on purpose. I wanted the guitar in the room.",
  },
];

export type VideoShelf = "year" | "favorites";

export type ShelfVideo = {
  provider: "youtube" | "vimeo";
  id: string;
  artist: string;
  title: string;
  note: string;
  tag: string;
  shelf: VideoShelf;
  date: string;
  source: string;
};

export function videoSource(video: { provider: string; id: string }) {
  return video.provider === "vimeo" ? `https://vimeo.com/${video.id}` : `https://www.youtube.com/watch?v=${video.id}`;
}

export function seedVideos(): ShelfVideo[] {
  const year = VIDEOS.map((video) => ({
    provider: "youtube" as const,
    id: video.id,
    artist: video.artist,
    title: video.title,
    note: video.note,
    tag: video.tag ?? "",
    shelf: "year" as const,
    date: "",
    source: `https://www.youtube.com/watch?v=${video.id}`,
  }));
  const favorites = FAVORITE_VIDEOS.map((video) => ({
    provider: "youtube" as const,
    id: video.id,
    artist: video.artist,
    title: video.title,
    note: video.note,
    tag: video.tag ?? "",
    shelf: "favorites" as const,
    date: "",
    source: `https://www.youtube.com/watch?v=${video.id}`,
  }));
  return [...year, ...favorites];
}

export function parseVideoSource(raw: string): { provider: "youtube" | "vimeo"; id: string } | null {
  const value = raw.trim();
  if (!value) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(value)) return { provider: "youtube", id: value };
  if (/^\d{6,12}$/.test(value)) return { provider: "vimeo", id: value };
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password) return null;
  const host = url.hostname.replace(/^www\./, "");
  if (host === "youtu.be") {
    const id = url.pathname.split("/").filter(Boolean)[0] ?? "";
    return /^[A-Za-z0-9_-]{11}$/.test(id) ? { provider: "youtube", id } : null;
  }
  if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com") {
    const query = url.searchParams.get("v") ?? "";
    if (/^[A-Za-z0-9_-]{11}$/.test(query)) return { provider: "youtube", id: query };
    const parts = url.pathname.split("/").filter(Boolean);
    const embedded = parts[0] === "embed" || parts[0] === "shorts" || parts[0] === "live" ? (parts[1] ?? "") : "";
    return /^[A-Za-z0-9_-]{11}$/.test(embedded) ? { provider: "youtube", id: embedded } : null;
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const parts = url.pathname.split("/").filter(Boolean);
    const id = parts[0] === "video" ? (parts[1] ?? "") : (parts[0] ?? "");
    return /^\d{6,12}$/.test(id) ? { provider: "vimeo", id } : null;
  }
  return null;
}

function clip(value: unknown, max: number) {
  return typeof value === "string" ? value.replace(/\u0000/g, "").trim().slice(0, max) : "";
}

export function normalizeVideoItems(value: unknown): { items: ShelfVideo[] } | { error: string } {
  if (!Array.isArray(value)) return { error: "The video list did not come through." };
  const items: ShelfVideo[] = [];
  for (const row of value.slice(0, 80)) {
    if (!row || typeof row !== "object") continue;
    const body = row as Record<string, unknown>;
    const source = clip(body.source ?? body.url, 300);
    const title = clip(body.title, 140);
    const artist = clip(body.artist, 80);
    const note = anchorsToMarkdown(clip(body.note, 600));
    const tag = clip(body.tag, 40);
    const date = /^\d{4}-\d{2}-\d{2}$/.test(clip(body.date, 10)) ? clip(body.date, 10) : "";
    if (!source && !title && !artist && !note && !tag) continue;
    const parsed = parseVideoSource(source || clip(body.id, 40));
    if (!parsed) return { error: "Each video needs a YouTube or Vimeo link." };
    items.push({
      provider: parsed.provider,
      id: parsed.id,
      artist: artist || "Untitled",
      title: title || "Untitled",
      note,
      tag,
      shelf: body.shelf === "favorites" ? "favorites" : "year",
      date,
      source: videoSource(parsed),
    });
  }
  return { items };
}

export function videoThumb(video: { provider?: string; id: string }) {
  if (video.provider === "vimeo") return "";
  return `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;
}

export function videoEmbed(video: { provider?: string; id: string }) {
  if (video.provider === "vimeo") return `https://player.vimeo.com/video/${video.id}?autoplay=1`;
  return `https://www.youtube.com/embed/${video.id}?autoplay=1`;
}
