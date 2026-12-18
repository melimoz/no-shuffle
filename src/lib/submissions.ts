import "server-only";
import { randomBytes } from "node:crypto";
import { sql } from "./db";
import { hashVoter } from "./http";
import { publishedPlaylists } from "./published";
import {
  cleanPlaylistUrl,
  cleanTrackUrl,
  isTargetId,
  nominationTargetsFor,
  playlistEmbed,
  playlistLabel,
  type GuestMix,
  type Nomination,
  type NominationTarget,
} from "./submission-types";
import { isVoterId } from "./voter";

const MAX_NOMINATIONS = 800;
const MAX_MIXES = 300;
const MAX_COSIGNS = 4000;
const MAX_COSIGNS_PER = 200;

type NominationRow = {
  id: string;
  playlist: string;
  artist: string;
  title: string;
  spotify_url: string | null;
  submitter: string;
  note: string;
  added: boolean | string | number;
  created_at: Date | string;
  cosigns: number | string;
  mine: boolean | string | number | null;
};

type MixRow = {
  id: string;
  title: string;
  spotify_url: string;
  spotify_id: string;
  submitter: string;
  pitch: string;
  status: string;
  created_at: Date | string;
};

function stamp(value: Date | string) {
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function asInt(value: unknown) {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : 0;
}

function asBool(value: unknown) {
  return value === true || value === "t" || value === "true" || value === 1 || value === "1";
}

function plain(value: unknown, max: number) {
  if (typeof value !== "string") return { error: "empty" as const };
  const text = value.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim();
  if (!text) return { error: "empty" as const };
  if (/[<>]/.test(text)) return { error: "html" as const };
  if (text.length > max) return { error: "long" as const };
  return { text };
}

function sentences(text: string) {
  const marked = text.split(/[.!?]+/).map((part) => part.trim()).filter(Boolean);
  return marked.length || 1;
}

function nominationIdOk(id: string) {
  return /^nom_[A-Za-z0-9_-]{8,24}$/.test(id);
}

function mixIdOk(id: string) {
  return /^mix_[A-Za-z0-9_-]{8,24}$/.test(id);
}

function fromNomination(row: NominationRow, targets?: NominationTarget[]): Nomination | null {
  const spotify = cleanTrackUrl(row.spotify_url ?? "");
  return {
    id: row.id,
    playlist: row.playlist,
    playlistLabel: playlistLabel(row.playlist, targets),
    artist: row.artist,
    title: row.title,
    spotifyUrl: spotify.ok ? spotify.url : null,
    name: row.submitter,
    note: row.note,
    added: asBool(row.added),
    cosigns: asInt(row.cosigns),
    mine: asBool(row.mine),
    createdAt: stamp(row.created_at),
  };
}

function fromMix(row: MixRow): GuestMix | null {
  const playlist = cleanPlaylistUrl(row.spotify_url);
  const embedUrl = playlistEmbed(row.spotify_id);
  if (!playlist || !embedUrl || playlist.id !== row.spotify_id) return null;
  if (row.status !== "pending" && row.status !== "approved") return null;
  return {
    id: row.id,
    title: row.title,
    spotifyUrl: playlist.url,
    embedUrl,
    name: row.submitter,
    pitch: row.pitch,
    status: row.status,
    createdAt: stamp(row.created_at),
  };
}

export async function listNominations(voterId: string | null): Promise<Nomination[]> {
  const hash = voterId && isVoterId(voterId) ? hashVoter(voterId) : "";
  const [rows, playlists] = await Promise.all([
    sql<NominationRow>(
      `select n.id, n.playlist, n.artist, n.title, n.spotify_url, n.submitter, n.note, n.added, n.created_at,
              (select count(*)::int from nomination_cosigns c where c.nomination_id = n.id) as cosigns,
              exists(select 1 from nomination_cosigns c where c.nomination_id = n.id and c.voter_hash = $1) as mine
       from nominations n
       order by n.created_at desc, n.id desc
       limit $2`,
      [hash, MAX_NOMINATIONS],
    ),
    publishedPlaylists(),
  ]);
  const targets = nominationTargetsFor(playlists);
  return rows.map((row) => fromNomination(row, targets)).filter((item): item is Nomination => item !== null);
}

export async function listMixes(includePending: boolean): Promise<GuestMix[]> {
  const rows = await sql<MixRow>(
    `select id, title, spotify_url, spotify_id, submitter, pitch, status, created_at
     from guest_mixes
     where ($1::boolean or status = 'approved')
     order by case when status = 'pending' then 0 else 1 end, created_at desc, id desc
     limit $2`,
    [includePending, MAX_MIXES],
  );
  return rows.map(fromMix).filter((item): item is GuestMix => item !== null);
}

async function countOf(table: "nominations" | "guest_mixes" | "nomination_cosigns") {
  const rows = await sql<{ n: string }>(`select count(*)::text as n from ${table}`);
  return asInt(rows[0]?.n);
}

export async function addNomination(input: {
  playlist?: unknown;
  artist?: unknown;
  title?: unknown;
  spotifyUrl?: unknown;
  name?: unknown;
  note?: unknown;
  voterId: string | null;
}) {
  const playlist = typeof input.playlist === "string" ? input.playlist : "";
  const targets = nominationTargetsFor(await publishedPlaylists());
  if (!isTargetId(playlist, targets)) return { error: "Pick a playlist.", status: 400 as const };
  const artist = plain(input.artist, 80);
  if ("error" in artist) {
    return { error: artist.error === "long" ? "That artist name is too long." : artist.error === "html" ? "Plain text only." : "Add the artist.", status: 400 as const };
  }
  const title = plain(input.title, 120);
  if ("error" in title) {
    return { error: title.error === "long" ? "That song title is too long." : title.error === "html" ? "Plain text only." : "Add the song title.", status: 400 as const };
  }
  const track = cleanTrackUrl(input.spotifyUrl);
  if (!track.ok) return { error: "That Spotify link has to be an open.spotify.com track.", status: 400 as const };
  const name = plain(input.name, 60);
  if ("error" in name) {
    return { error: name.error === "long" ? "That name is too long." : name.error === "html" ? "Plain text only." : "Add your name.", status: 400 as const };
  }
  const note = plain(input.note, 280);
  if ("error" in note) {
    return {
      error: note.error === "long" ? "Keep the note to one or two short sentences." : note.error === "html" ? "Plain text only." : "Say why it belongs.",
      status: 400 as const,
    };
  }
  const count = sentences(note.text);
  if (count < 1 || count > 2) return { error: "Say why it belongs, in one or two sentences.", status: 400 as const };
  if ((await countOf("nominations")) >= MAX_NOMINATIONS) {
    return { error: "The board is full right now.", status: 503 as const };
  }
  const id = `nom_${randomBytes(9).toString("base64url")}`;
  await sql(
    `insert into nominations (id, playlist, artist, title, spotify_url, submitter, note)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [id, playlist, artist.text, title.text, track.url, name.text, note.text],
  );
  return { nominations: await listNominations(input.voterId) };
}

export async function addCosign(nominationId: string, voterId: string) {
  if (!nominationIdOk(nominationId) || !isVoterId(voterId)) {
    return { error: "That nomination isn’t here.", status: 404 as const };
  }
  const found = await sql<{ id: string }>("select id from nominations where id = $1", [nominationId]);
  if (!found.length) return { error: "That nomination isn’t here.", status: 404 as const };
  const hash = hashVoter(voterId);
  const already = await sql("select 1 as ok from nomination_cosigns where nomination_id = $1 and voter_hash = $2", [
    nominationId,
    hash,
  ]);
  if (already.length) return { nominations: await listNominations(voterId) };
  const totals = await sql<{ all: string; one: string }>(
    `select (select count(*) from nomination_cosigns)::text as all,
            (select count(*) from nomination_cosigns where nomination_id = $1)::text as one`,
    [nominationId],
  );
  if (asInt(totals[0]?.all) >= MAX_COSIGNS || asInt(totals[0]?.one) >= MAX_COSIGNS_PER) {
    return { error: "Cosigns are full on this one right now.", status: 503 as const };
  }
  await sql(
    `insert into nomination_cosigns (nomination_id, voter_hash)
     values ($1, $2)
     on conflict (nomination_id, voter_hash) do nothing`,
    [nominationId, hash],
  );
  return { nominations: await listNominations(voterId) };
}

export async function addMix(input: { title?: unknown; spotifyUrl?: unknown; name?: unknown; pitch?: unknown }) {
  const title = plain(input.title, 80);
  if ("error" in title) {
    return { error: title.error === "long" ? "That title is too long." : title.error === "html" ? "Plain text only." : "Add a playlist title.", status: 400 as const };
  }
  const playlist = cleanPlaylistUrl(input.spotifyUrl);
  if (!playlist) return { error: "That Spotify link has to be an open.spotify.com playlist.", status: 400 as const };
  const name = plain(input.name, 60);
  if ("error" in name) {
    return { error: name.error === "long" ? "That name is too long." : name.error === "html" ? "Plain text only." : "Add your name.", status: 400 as const };
  }
  const pitch = plain(input.pitch, 480);
  if ("error" in pitch) {
    return {
      error: pitch.error === "long" ? "Keep the pitch to two or three sentences." : pitch.error === "html" ? "Plain text only." : "Write the pitch.",
      status: 400 as const,
    };
  }
  const count = sentences(pitch.text);
  if (count < 2 || count > 3) return { error: "Write the pitch in two or three sentences.", status: 400 as const };
  if ((await countOf("guest_mixes")) >= MAX_MIXES) {
    return { error: "The mix queue is full right now.", status: 503 as const };
  }
  const id = `mix_${randomBytes(9).toString("base64url")}`;
  await sql(
    `insert into guest_mixes (id, title, spotify_url, spotify_id, submitter, pitch, status)
     values ($1, $2, $3, $4, $5, $6, 'pending')`,
    [id, title.text, playlist.url, playlist.id, name.text, pitch.text],
  );
  return { ok: true as const };
}

async function studioPayload(voterId: string | null) {
  const [nominations, mixes] = await Promise.all([listNominations(voterId), listMixes(true)]);
  return { nominations, mixes };
}

export async function moderateSubmission(input: { kind?: unknown; id?: unknown; action?: unknown }) {
  const kind = input.kind === "mix" || input.kind === "nomination" ? input.kind : "";
  const id = typeof input.id === "string" ? input.id : "";
  const action = typeof input.action === "string" ? input.action : "";
  if (kind === "mix") {
    if (!mixIdOk(id)) return { error: "That mix isn’t here.", status: 404 as const };
    const found = await sql<{ id: string }>("select id from guest_mixes where id = $1", [id]);
    if (!found.length) return { error: "That mix isn’t here.", status: 404 as const };
    if (action === "delete") await sql("delete from guest_mixes where id = $1", [id]);
    else if (action === "approve") await sql("update guest_mixes set status = 'approved' where id = $1", [id]);
    else if (action === "unpublish") await sql("update guest_mixes set status = 'pending' where id = $1", [id]);
    else return { error: "That action isn’t available.", status: 400 as const };
  } else if (kind === "nomination") {
    if (!nominationIdOk(id)) return { error: "That nomination isn’t here.", status: 404 as const };
    const found = await sql<{ id: string }>("select id from nominations where id = $1", [id]);
    if (!found.length) return { error: "That nomination isn’t here.", status: 404 as const };
    if (action === "delete") await sql("delete from nominations where id = $1", [id]);
    else if (action === "added") await sql("update nominations set added = true where id = $1", [id]);
    else if (action === "unmark") await sql("update nominations set added = false where id = $1", [id]);
    else return { error: "That action isn’t available.", status: 400 as const };
  } else {
    return { error: "That action isn’t available.", status: 400 as const };
  }
  return studioPayload(null);
}
