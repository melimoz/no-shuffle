import "server-only";
import { cache } from "react";
import { appleMusicFor, fetchAppleMusicUrl } from "./apple-music";
import { fetchArtistPhoto } from "./artist-photo";
import { coverFor, coverFromUri, PHOTOS } from "./artwork";
import { LISTICLES, PLAYLIST_PIECES, type CatalogPiece } from "./catalog";
import {
  POSTS,
  presentSong,
  rotationSong,
  seedSongs,
  type Category,
  type LiveShow,
  type NewsDetails,
  type Post,
  type Song,
  type Verdict,
} from "./content";
import { isVerdict, legacyVerdictProse, ratingFrom } from "./verdicts";
import { appleLinkFrom, mediaLinks, parseBandcampUrl, parseEmbed, spotifyEmbed, spotifyOpen, type Media } from "./embeds";
import { isoFromDayNumber, pacificDayNumber } from "./format";
import { byNewest } from "./order";
import { resolveSiteSettings, settingsForm, type SiteSettingsInput } from "./site-settings";
import { fetchSpotifyCover } from "./spotify-artwork";
import { fetchSpotifyPlaylistTracks } from "./spotify-playlist";
import { seedFavorites, type HouseFavorite } from "./favorites";
import { seedVideos, type ShelfVideo } from "./videos";
import { listDocs, normalizePlaylistTracks, saveDoc, spotifyPlaylistFrom, type StudioRow } from "./studio-store";
import type { CatalogTrack } from "./tracks";

export type PostEdit = {
  title: string;
  dek: string;
  date: string;
  artist: string;
  work: string;
  tags: string[];
  verdict: Verdict | "";
  skips: string;
  sideTags: string[];
  paragraphs: string[];
  quote: string;
  category: Category;
  format: "album" | "ep" | "song";
  spotifyUrl: string;
  appleUrl?: string;
  bandcampUrl?: string;
  status?: "published" | "draft";
  venue: string;
  city: string;
  showDate: string;
  opener: string;
  newsKeyDate?: string;
  newsLabel?: string;
  newsActionUrl?: string;
  newsActionLabel?: string;
  youtubeId?: string;
  image: string;
  imageCredit?: string;
  imageLicense?: string;
  imageLicenseUrl?: string;
  imagePage?: string;
  cover?: string;
  heroImage?: string;
  heroCaption?: string;
  featureLayout?: boolean;
  dropCap?: boolean;
};

export type SongEdit = {
  title: string;
  artist: string;
  year: "2025" | "2026";
  list: string;
  tags: string[];
  commentary: [string, string];
  spotifyUrl: string;
  spotifyId: string;
  kind: "track" | "album";
  appleUrl?: string;
  bandcampUrl?: string;
  youtubeId: string;
  pinDate: string;
  cover?: string;
};

export type ListicleEdit = {
  title: string;
  dek: string;
  pull: string;
  paragraphs: string[];
  date?: string;
  appleUrl?: string;
};

export type PlaylistEdit = {
  title: string;
  dek: string;
  date: string;
  stamp: string;
  subtitle: string;
  pull: string;
  paragraphs: string[];
  spotifyUrl: string;
  spotifyId: string;
  appleUrl?: string;
  status?: "published" | "draft";
  cover: string;
  trackCount: number;
  tracks?: CatalogTrack[];
};

const DEFAULT_LEAD = "listicle:best-of-2026-so-far";

function cleanDate(value: string | undefined, fallback: string) {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : fallback;
}
export type AboutEdit = { description: string; pull: string; paragraphs: string[] };
export type PinnedEdit = { src: string; alt: string; note: string; credit: string; creditUrl: string };

const ABOUT_SEED: AboutEdit = {
  description:
    "Melissa Shain on No Shuffle. The Best Of lists are the current rotation. Last.fm is the long archive, scrobbling since April 22, 2010.",
  pull: "If I restart it, it counts. If I only think it would look good on a list, it doesn’t.",
  paragraphs: [
    "Hey, it’s Melissa Shain. From 2009 to 2013 I kept a music blog called The Shizz w/ MMbizz. Song of the day, reviews, [year-end lists](/listicles), the occasional essay, and a poll if I wanted to be told I was wrong. The old posts are in the [archive](/archive), dates and all. Some of them say “roflkopter.” I am leaving that alone.",
    "No Shuffle is me doing it again in 2026. I pick the order. I don’t want the player skipping ahead of the song I put first. I like making the page look like a thing you could leave on a table, but the writing still has to say whether the song is any good. Did I miss your favorite? I probably did. Sorry!",
    "What I’m actually playing: Best of 2026 so far opens with Grace Ives, “Dance With Me.” 2025 opens with Wednesday, “Wound Up Here (By Holdin On).” 2024 opens with Charli xcx, “Sympathy is a knife.” Also in heavy rotation: Geese, Ratboys, Courtney Barnett, Aldous Harding, This Is Lorelei, Waxahatchee, Japanese Breakfast, Wet Leg. That’s what I’ve actually been playing, a playlist with opinions attached.",
    "[Last.fm](https://www.last.fm/user/mmbizz) is the other paper trail, and it has a hole in the middle. I’ve been scrobbling as [mmbizz](https://www.last.fm/user/mmbizz) since April 22, 2010: 115,455 plays across 5,120 artists. Then I lapsed for years, and I still forget to hit scrobble. The all-time chart is piled with the original blog era. Tegan and Sara’s 6,032 lives there, with Fiona Apple and Death Cab for Cutie just behind, because those were the years the logger was awake. Guster is in that top ten too. I still love those records. They are just not what 2026 sounds like over here.",
    "This is noshuffle.net. Start with [today’s song](/song-of-the-day), read the [Dance With Me piece](/reviews/dance-with-me), or [nominate a song](/submit). I wrote a whole thing about ranking a year while it’s still happening, under [Essays](/reviews/ranking-while-its-still-2026).",
  ],
};

const PINNED_NOTE = "Sleater-Kinney at Yo Yo a Go Go. I taped this one up because you can see the guitars working, and nobody in the room looks bored.";

export function pinnedSeed(): PinnedEdit {
  const photo = PHOTOS.home;
  return {
    src: photo.src,
    alt: photo.alt,
    note: PINNED_NOTE,
};
}
