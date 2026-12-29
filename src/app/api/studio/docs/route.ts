import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { appleMusicFor, fetchAppleMusicUrl } from "@/lib/apple-music";
import { fetchArtistPhoto } from "@/lib/artist-photo";
import { coverFor, coverFromUri } from "@/lib/artwork";
import { LISTICLES, PLAYLIST_PIECES } from "@/lib/catalog";
import { POSTS, seedSongs } from "@/lib/content";
import { normalizeFavoriteItems } from "@/lib/favorites";
import { rejectCrossSite } from "@/lib/http";
import { fetchSpotifyCover } from "@/lib/spotify-artwork";
import { fetchSpotifyPlaylistTracks } from "@/lib/spotify-playlist";
import { readStudioCookie, sessionValid, studioPassword } from "@/lib/studio-auth";
import { isSiteImageSrc } from "@/lib/site-settings";
import {
  deleteDoc,
  docIdOk,
  getDoc,
  normalizeDoc,
  recordRevision,
  saveDoc,
  slugOk,
  spotifyAnyFrom,
  spotifyFrom,
  spotifyPlaylistFrom,
} from "@/lib/studio-store";
import { normalizeVideoItems } from "@/lib/videos";

export const dynamic = "force-dynamic";

const UPLOADED_MEDIA_RE = /^\/api\/site-media\/post-[a-f0-9]{12}$/;
const COVER_POSITION_RE = /^\d{1,3}%\s+\d{1,3}%$/;

function revalidateFor(kind: string, slug?: string) {
  revalidatePath("/");
  if (kind === "post") {
    revalidatePath("/reviews");
    if (slug) revalidatePath(`/reviews/${slug}`);
    revalidatePath("/artists");
  } else if (kind === "song") {
    revalidatePath("/song-of-the-day");
    revalidatePath("/artists");
    revalidatePath("/cover-art");
  } else if (kind === "listicle") {
    revalidatePath("/listicles");
    if (slug) revalidatePath(`/listicles/${slug}`);
    revalidatePath("/artists");
    revalidatePath("/games");
    revalidatePath("/cover-art");
  } else if (kind === "playlist") {
    revalidatePath("/playlists");
    if (slug) revalidatePath(`/playlists/${slug}`);
    revalidatePath("/artists");
    revalidatePath("/games");
    revalidatePath("/cover-art");
  } else if (kind === "about") {
    revalidatePath("/about");
  } else if (kind === "settings") {
    revalidatePath("/about");
    revalidatePath("/archive");
    revalidatePath("/song-of-the-day");
    revalidatePath("/listicles");
    revalidatePath("/playlists");
    revalidatePath("/reviews");
    revalidatePath("/cover-art");
  }
}

async function gate(request: Request) {
  if (!studioPassword()) {
    return NextResponse.json({ error: "Set STUDIO_PASSWORD in App Secrets before editing." }, { status: 503 });
  }
  if (rejectCrossSite(request)) {
    return NextResponse.json({ error: "Cross-site request refused." }, { status: 403 });
  }
  const ok = await sessionValid(readStudioCookie(request.headers.get("cookie")));
  if (!ok) return NextResponse.json({ error: "Sign in again." }, { status: 401 });
  return null;
}

function isSeed(kind: string, slug: string) {
  if (kind === "about" || kind === "pinned" || kind === "lead" || kind === "settings" || kind === "videos" || kind === "favorites") return true;
  if (kind === "post") return POSTS.some((post) => post.slug === slug);
  if (kind === "song") return seedSongs().some((song) => song.spotifyId === slug);
  if (kind === "listicle") return LISTICLES.some((piece) => piece.slug === slug);
  if (kind === "playlist") return PLAYLIST_PIECES.some((piece) => piece.slug === slug);
  return false;
}

export async function PUT(request: Request) {
  const denied = await gate(request);
  if (denied) return denied;
  const payload = (await request.json().catch(() => null)) as {
    id?: unknown;
    kind?: unknown;
    slug?: unknown;
    body?: unknown;
  } | null;
  const kind = typeof payload?.kind === "string" ? payload.kind : "";
  const slug = typeof payload?.slug === "string" ? payload.slug : "";
  const id = typeof payload?.id === "string" ? payload.id : "";
  if (!docIdOk(id) || !["post", "song", "listicle", "playlist", "about", "pinned", "lead", "settings", "videos", "favorites"].includes(kind)) {
    return NextResponse.json({ error: "That piece isn’t something Studio can save." }, { status: 400 });
  }
  if ((kind === "about" || kind === "pinned" || kind === "lead" || kind === "settings" || kind === "videos" || kind === "favorites") && (id !== kind || slug !== kind)) {
    return NextResponse.json({ error: "That piece isn’t something Studio can save." }, { status: 400 });
  }
  if (kind === "videos") {
    const checked = normalizeVideoItems((payload?.body as { items?: unknown } | null)?.items);
    if ("error" in checked) return NextResponse.json({ error: checked.error }, { status: 400 });
    if (!checked.items.length) {
      await deleteDoc(id);
      revalidateFor(kind, slug);
      return NextResponse.json({ ok: true, restored: true });
    }
    await saveDoc({ id, kind, slug, body: { items: checked.items }, seeded: true });
    revalidateFor(kind, slug);
    return NextResponse.json({ ok: true, items: checked.items });
  }
  if (kind === "favorites") {
    const checked = normalizeFavoriteItems((payload?.body as { items?: unknown } | null)?.items);
    if ("error" in checked) return NextResponse.json({ error: checked.error }, { status: 400 });
    if (!checked.items.length) {
      await deleteDoc(id);
      revalidateFor(kind, slug);
      return NextResponse.json({ ok: true, restored: true });
    }
    const items = await Promise.all(
      checked.items.map(async (item) => {
        if (item.cover) return item;
        const spotify = spotifyFrom(item.spotifyUrl) ?? spotifyFrom(item.href);
        if (!spotify) return item;
        const resolved = await fetchSpotifyCover(spotify.kind, spotify.id);
        return resolved ? { ...item, cover: resolved } : item;
      }),
    );
    await saveDoc({ id, kind, slug, body: { items }, seeded: true });
    revalidateFor(kind, slug);
    return NextResponse.json({ ok: true, items });
  }
  if (kind === "settings") {
    const raw = payload?.body as { aboutPhoto?: unknown; authorAvatar?: unknown } | null;
    for (const field of [raw?.aboutPhoto, raw?.authorAvatar]) {
      const value = typeof field === "string" ? field.trim() : "";
      if (value && !isSiteImageSrc(value)) {
        return NextResponse.json({ error: "Use an https link or upload a photo." }, { status: 400 });
      }
    }
  }
  if (kind !== "about" && kind !== "pinned" && kind !== "lead" && kind !== "settings") {
    if (!slugOk(slug) && !(kind === "song" && /^[A-Za-z0-9]{10,40}$/.test(slug))) {
      return NextResponse.json({ error: "Use a short lowercase slug." }, { status: 400 });
    }
    if (id !== `${kind}:${slug}`) {
      return NextResponse.json({ error: "That piece isn’t something Studio can save." }, { status: 400 });
    }
  }
  const body = normalizeDoc(kind, slug, payload?.body);
  if (!body) return NextResponse.json({ error: "Nothing to save." }, { status: 400 });
  if (kind === "pinned") {
    const raw = payload?.body as { src?: unknown; target?: unknown };
    if (typeof raw?.src === "string" && raw.src.trim() && !body.src) {
      return NextResponse.json({ error: "The image has to be an https link." }, { status: 400 });
    }
    const rawTarget = typeof raw?.target === "string" ? raw.target.trim() : "";
    (body as Record<string, unknown>).target = /^(post|listicle):[a-z0-9-]{1,80}$/.test(rawTarget) ? rawTarget : "";
  }
  const seeded = isSeed(kind, slug);
  if (kind === "post") {
    const raw = payload?.body as {
      cover?: unknown;
      coverPosition?: unknown;
      shortDek?: unknown;
      appleUrl?: unknown;
      bandcampUrl?: unknown;
      newsActionUrl?: unknown;
    };
    const rawPos = typeof raw?.coverPosition === "string" ? raw.coverPosition.trim() : "";
    (body as Record<string, unknown>).coverPosition = COVER_POSITION_RE.test(rawPos) ? rawPos : "";
    const rawShortDek = typeof raw?.shortDek === "string" ? raw.shortDek.trim() : "";
    (body as Record<string, unknown>).shortDek = rawShortDek;
    if (typeof raw?.cover === "string" && raw.cover.trim() && !("cover" in body && body.cover)) {
      return NextResponse.json({ error: "The artwork link has to be an https URL or an uploaded photo." }, { status: 400 });
    }
    if (typeof raw?.appleUrl === "string" && raw.appleUrl.trim() && !("appleUrl" in body && body.appleUrl)) {
      return NextResponse.json({ error: "That Apple Music link has to be a music.apple.com song, album, or playlist URL." }, { status: 400 });
    }
    if (typeof raw?.bandcampUrl === "string" && raw.bandcampUrl.trim() && !("bandcampUrl" in body && body.bandcampUrl)) {
      return NextResponse.json({ error: "That Bandcamp link has to be an https://...bandcamp.com URL." }, { status: 400 });
    }
    if (typeof raw?.newsActionUrl === "string" && raw.newsActionUrl.trim() && !("newsActionUrl" in body && body.newsActionUrl)) {
      return NextResponse.json({ error: "The announcement link has to be an https URL." }, { status: 400 });
    }
    const postBody = body as {
      category: string;
      title: string;
      artist: string;
      work: string;
      spotifyUrl: string;
      appleUrl: string;
      youtubeId: string;
      cover: string;
      image: string;
      imageCredit: string;
      imageLicense: string;
      imageLicenseUrl: string;
      imagePage: string;
    };
    const spotify = spotifyAnyFrom(postBody.spotifyUrl);
    const existing = await getDoc(id).catch(() => null);
    const seedPost = seeded ? POSTS.find((post) => post.slug === slug) ?? null : null;
    const prevSpotify =
      spotifyAnyFrom(existing?.body?.spotifyUrl)?.id || seedPost?.media?.spotifyId || "";
    const prevCover =
      typeof existing?.body?.cover === "string" && existing.body.cover
        ? existing.body.cover
        : seedPost?.media?.spotifyId
          ? coverFor(seedPost.media.spotifyId) ?? ""
          : "";
    const prevApple =
      typeof existing?.body?.appleUrl === "string" && existing.body.appleUrl
        ? existing.body.appleUrl
        : seedPost?.media?.spotifyId
          ? appleMusicFor(seedPost.media.spotifyId) ?? ""
          : "";
    const spotifyChanged = Boolean(prevSpotify && spotify?.id && prevSpotify !== spotify.id);
    const keepingOldCover = Boolean(prevCover && postBody.cover === prevCover);
    const keepingOldApple = Boolean(prevApple && postBody.appleUrl === prevApple);
    const isLive = postBody.category === "live";
    const isNews = postBody.category === "news";
    const needCover = Boolean(!isLive && spotify?.id && (!postBody.cover || (spotifyChanged && keepingOldCover)));
    const needApple = Boolean(
      spotify?.id &&
        (spotify.kind === "track" || spotify.kind === "album") &&
        (!postBody.appleUrl || (spotifyChanged && keepingOldApple)),
    );
    const needArtistPhoto = Boolean(
      postBody.artist &&
        !postBody.image &&
        (isLive || (isNews && !spotify?.id && !postBody.cover && !postBody.youtubeId)),
    );
    if (needCover || needApple || needArtistPhoto) {
      const [resolvedCover, resolvedApple, resolvedPhoto] = await Promise.all([
        needCover && spotify ? fetchSpotifyCover(spotify.kind, spotify.id) : Promise.resolve(null),
        needApple && spotify && (spotify.kind === "track" || spotify.kind === "album")
          ? fetchAppleMusicUrl({
              kind: spotify.kind,
              artist: postBody.artist,
              title: postBody.work || postBody.title,
              spotifyId: spotify.id,
            })
          : Promise.resolve(null),
        needArtistPhoto ? fetchArtistPhoto(postBody.artist) : Promise.resolve(null),
      ]);
      if (needCover) postBody.cover = resolvedCover ?? "";
      if (needApple) postBody.appleUrl = resolvedApple ?? "";
      if (needArtistPhoto && resolvedPhoto) {
        postBody.image = resolvedPhoto.src;
        postBody.imageCredit = resolvedPhoto.credit;
        postBody.imageLicense = resolvedPhoto.license;
        postBody.imageLicenseUrl = resolvedPhoto.licenseUrl;
        postBody.imagePage = resolvedPhoto.page;
      }
    }
  }
  if (kind === "song") {
    const raw = payload?.body as { cover?: unknown; appleUrl?: unknown; bandcampUrl?: unknown; year?: unknown };
    if (typeof raw?.cover === "string" && raw.cover.trim() && !("cover" in body && body.cover)) {
      return NextResponse.json({ error: "The artwork link has to be an https URL." }, { status: 400 });
    }
    if (typeof raw?.appleUrl === "string" && raw.appleUrl.trim() && !("appleUrl" in body && body.appleUrl)) {
      return NextResponse.json({ error: "That Apple Music link has to be a music.apple.com song or album URL." }, { status: 400 });
    }
    if (typeof raw?.bandcampUrl === "string" && raw.bandcampUrl.trim() && !("bandcampUrl" in body && body.bandcampUrl)) {
      return NextResponse.json({ error: "That Bandcamp link has to be an https://...bandcamp.com URL." }, { status: 400 });
    }
    if (!seeded && !("spotifyId" in body && body.spotifyId)) {
      return NextResponse.json({ error: "A new song needs a Spotify track or album link." }, { status: 400 });
    }
    const songBody = body as {
      title: string;
      artist: string;
      year: string;
      spotifyId: string;
      kind: "track" | "album";
      appleUrl: string;
      cover: string;
    };
    if (typeof raw?.year === "string") {
      songBody.year = raw.year.trim().slice(0, 4);
    }
    const existing = await getDoc(id).catch(() => null);
    const seedSong = seeded ? seedSongs().find((song) => song.spotifyId === slug) ?? null : null;
    const prevSpotifyId =
      typeof existing?.body?.spotifyId === "string" && existing.body.spotifyId
        ? existing.body.spotifyId
        : seedSong?.spotifyId ?? "";
    const prevCover =
      typeof existing?.body?.cover === "string" && existing.body.cover
        ? existing.body.cover
        : seedSong
          ? coverFor(seedSong.spotifyId) ?? ""
          : "";
    const prevApple =
      typeof existing?.body?.appleUrl === "string" && existing.body.appleUrl
        ? existing.body.appleUrl
        : seedSong
          ? appleMusicFor(seedSong.spotifyId) ?? ""
          : "";
    const spotifyChanged = Boolean(prevSpotifyId && songBody.spotifyId && prevSpotifyId !== songBody.spotifyId);
    const keepingOldCover = Boolean(prevCover && songBody.cover === prevCover);
    const keepingOldApple = Boolean(prevApple && songBody.appleUrl === prevApple);
    const needCover = Boolean(songBody.spotifyId && (!songBody.cover || (spotifyChanged && keepingOldCover)));
    const needApple = Boolean(songBody.spotifyId && (!songBody.appleUrl || (spotifyChanged && keepingOldApple)));
    if (songBody.spotifyId && (needCover || needApple)) {
      const [resolvedCover, resolvedApple] = await Promise.all([
        needCover ? fetchSpotifyCover(songBody.kind, songBody.spotifyId) : Promise.resolve(null),
        needApple
          ? fetchAppleMusicUrl({
              kind: songBody.kind,
              artist: songBody.artist,
              title: songBody.title,
              spotifyId: songBody.spotifyId,
            })
          : Promise.resolve(null),
      ]);
      if (needCover) songBody.cover = resolvedCover ?? "";
      if (needApple) songBody.appleUrl = resolvedApple ?? "";
    }
  }
  if (kind === "listicle") {
    const raw = payload?.body as { appleUrl?: unknown };
    if (typeof raw?.appleUrl === "string" && raw.appleUrl.trim() && !("appleUrl" in body && body.appleUrl)) {
      return NextResponse.json({ error: "That Apple Music link has to be a music.apple.com playlist URL." }, { status: 400 });
    }
  }
  if (kind === "playlist") {
    const raw = payload?.body as { cover?: unknown; appleUrl?: unknown; keyTracks?: unknown };
    const rawCover = typeof raw?.cover === "string" ? raw.cover.trim() : "";
    if (rawCover && UPLOADED_MEDIA_RE.test(rawCover)) {
      (body as Record<string, unknown>).cover = rawCover;
    } else if (rawCover && !("cover" in body && body.cover)) {
      return NextResponse.json({ error: "The artwork link has to be an https URL or an uploaded photo." }, { status: 400 });
    }
    if (typeof raw?.appleUrl === "string" && raw.appleUrl.trim() && !("appleUrl" in body && body.appleUrl)) {
      return NextResponse.json({ error: "That Apple Music link has to be a music.apple.com playlist URL." }, { status: 400 });
    }
    const playlistBody = body as {
      spotifyId: string;
      spotifyUrl: string;
      cover: string;
      trackCount: number;
      tracks: { rank: number; title: string; artist: string; uri: string; href: string }[];
      keyTracks?: { position: number; note: string }[];
    };
    if (Array.isArray(raw?.keyTracks)) {
      playlistBody.keyTracks = raw.keyTracks
        .map((item) => {
          const row = item as { position?: unknown; note?: unknown };
          const position = Number(row?.position);
          const note = typeof row?.note === "string" ? row.note.trim() : "";
          return Number.isInteger(position) && position > 0 && note ? { position, note } : null;
        })
        .filter((row): row is { position: number; note: string } => row !== null);
    }
    if (!seeded && !playlistBody.spotifyId) {
      return NextResponse.json({ error: "A new playlist needs a Spotify playlist link." }, { status: 400 });
    }
    const existing = await getDoc(id).catch(() => null);
    const seedPiece = seeded ? PLAYLIST_PIECES.find((piece) => piece.slug === slug) ?? null : null;
    const prevSpotifyId =
      (typeof existing?.body?.spotifyId === "string" && existing.body.spotifyId) ||
      spotifyPlaylistFrom(existing?.body?.spotifyUrl)?.id ||
      seedPiece?.id ||
      "";
    const prevCover =
      typeof existing?.body?.cover === "string" && existing.body.cover
        ? existing.body.cover
        : seedPiece?.tracks[0]
          ? coverFromUri(seedPiece.tracks[0].uri) ?? ""
          : "";
    const spotifyChanged = Boolean(prevSpotifyId && playlistBody.spotifyId && prevSpotifyId !== playlistBody.spotifyId);
    const keepingOldCover = Boolean(prevCover && playlistBody.cover === prevCover);
    const needTracks = Boolean(
      playlistBody.spotifyId &&
        (spotifyChanged || (!playlistBody.tracks.length && !seedPiece)),
    );
    const needCover = Boolean(playlistBody.spotifyId && (!playlistBody.cover || (spotifyChanged && keepingOldCover)));
    if (needTracks) {
      const synced = await fetchSpotifyPlaylistTracks(playlistBody.spotifyId, { forceRefresh: spotifyChanged });
      if (synced?.tracks.length) {
        playlistBody.tracks = synced.tracks;
        if (!playlistBody.trackCount || spotifyChanged) {
          playlistBody.trackCount = synced.tracks.length;
        }
        if (needCover && synced.cover) {
          playlistBody.cover = synced.cover;
        }
      }
    }
    if (needCover && !playlistBody.cover && playlistBody.spotifyId) {
      const resolved = await fetchSpotifyCover("playlist", playlistBody.spotifyId);
      playlistBody.cover = resolved ?? "";
    }
  }
  await saveDoc({ id, kind, slug, body, seeded });
  revalidateFor(kind, slug);
  return NextResponse.json({ ok: true, id, body });
}

export async function DELETE(request: Request) {
  const denied = await gate(request);
  if (denied) return denied;
  const payload = (await request.json().catch(() => null)) as { id?: unknown; mode?: unknown } | null;
  const id = typeof payload?.id === "string" ? payload.id : "";
  const mode = payload?.mode === "delete" ? "delete" : "revert";
  if (!docIdOk(id)) return NextResponse.json({ error: "Nothing to remove." }, { status: 400 });
  if (mode === "delete" && id.includes(":")) {
    const [kind, slug] = id.split(":");
    if ((kind === "post" || kind === "song" || kind === "playlist" || kind === "listicle") && isSeed(kind, slug)) {
      await saveDoc({ id, kind, slug, body: { deleted: true }, seeded: true });
      revalidateFor(kind, slug);
      return NextResponse.json({ ok: true, deleted: true, restorable: true });
    }
  }
  if (mode === "revert") {
    const existing = await getDoc(id).catch(() => null);
    if (existing) await recordRevision(existing);
  }
  await deleteDoc(id);
  const [kind, slug] = id.includes(":") ? id.split(":") : [id, undefined];
  revalidateFor(kind, slug);
  return NextResponse.json({ ok: true, deleted: mode === "delete" });
}
